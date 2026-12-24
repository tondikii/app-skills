#!/usr/bin/env node
// Visual reference catalog lookup, iTunes screenshot fetch, local upload registration, and promotion helper.
// Zero-dependency (Node >= 18).
// Usage:
//   node fetch-references.mjs catalog --archetype=<name> [--surfaces=a,b] [--include-user-upload] [--format=table|json]
//   node fetch-references.mjs itunes --term="<query>" [--country=us] [--limit=5] [--device=iphone|ipad] [--max-images=2] [--out=docs/design/references]
//   node fetch-references.mjs register --file=<path> --source-id=<id> --name="<Product>" [--role=domain-peer] [--url="https://..."] [--out=docs/design/references]
//   node fetch-references.mjs promote (--id=<id> | --file=<path>) [--slot=R1] [--out=docs/design/references]

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_CATALOG_PATH = path.resolve(SCRIPT_DIR, '..', 'references', 'source-catalog.json');
const DEFAULT_OUT_DIR = 'docs/design/references';
const TIER_ORDER = { auto: 0, 'public-browse': 1, 'limited-preview': 2, 'user-upload': 3 };
const VALID_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_IMAGES_PER_RUN = 12;
const FETCH_TIMEOUT_MS = 15000;

export function parseArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      if (eq !== -1) {
        flags[a.slice(2, eq)] = a.slice(eq + 1);
      } else {
        flags[a.slice(2)] = true;
      }
    } else {
      positional.push(a);
    }
  }
  return { command: positional[0] || '', positional: positional.slice(1), flags };
}

export function slugify(text) {
  const s = String(text || 'ref')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return s || 'ref';
}

export function loadCatalog(catalogPath = DEFAULT_CATALOG_PATH) {
  const raw = fs.readFileSync(catalogPath, 'utf8');
  return JSON.parse(raw);
}

export function validateHttpsUrl(rawUrl) {
  let u;
  try {
    u = new URL(rawUrl);
  } catch {
    throw new Error(`Invalid URL: ${rawUrl}`);
  }
  if (u.protocol !== 'https:') {
    throw new Error(`Only HTTPS URLs are allowed (got ${u.protocol}): ${rawUrl}`);
  }
  return u;
}

export function isUserUploadDomain(rawUrl, catalog) {
  if (!rawUrl) return null;
  let host;
  try {
    host = new URL(rawUrl).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return null;
  }
  for (const src of catalog.sources || []) {
    if (src.access_tier !== 'user-upload') continue;
    try {
      const srcHost = new URL(src.url).hostname.toLowerCase().replace(/^www\./, '');
      if (host === srcHost || host.endsWith(`.${srcHost}`)) return src;
    } catch {
      continue;
    }
  }
  return null;
}

export function queryCatalog(catalog, { archetype, surfaces = [], includeUserUpload = false } = {}) {
  const archetypeCats = archetype && catalog.archetype_map?.[archetype] ? catalog.archetype_map[archetype] : [];
  if (archetype && !catalog.archetype_map?.[archetype]) {
    throw new Error(`Unknown archetype "${archetype}". Valid: ${Object.keys(catalog.archetype_map || {}).join(', ')}`);
  }
  const wanted = new Set([...archetypeCats, ...surfaces.filter(Boolean)]);
  const matched = (catalog.sources || []).filter((s) => {
    if (wanted.size === 0) return true;
    return (s.categories || []).some((c) => wanted.has(c));
  });
  matched.sort((a, b) => (TIER_ORDER[a.access_tier] ?? 9) - (TIER_ORDER[b.access_tier] ?? 9));

  const excludedUserUpload = matched.filter((s) => s.access_tier === 'user-upload');
  const sources = includeUserUpload ? matched : matched.filter((s) => s.access_tier !== 'user-upload');

  return {
    archetype: archetype || null,
    surfaces: [...wanted],
    sources,
    excluded_user_upload_count: includeUserUpload ? 0 : excludedUserUpload.length,
    excluded_user_upload_ids: includeUserUpload ? [] : excludedUserUpload.map((s) => s.id),
  };
}

export function parsePngDimensions(buf) {
  if (buf.length < 24) return null;
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (!buf.subarray(0, 8).equals(sig)) return null;
  if (buf.subarray(12, 16).toString('ascii') !== 'IHDR') return null;
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  if (!width || !height) return null;
  return { format: 'png', width, height };
}

export function parseJpegDimensions(buf) {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 9 < buf.length) {
    if (buf[offset] !== 0xff) {
      offset++;
      continue;
    }
    const marker = buf[offset + 1];
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      offset += 2;
      continue;
    }
    if (marker === 0xd9 || marker === 0xda) break;
    const len = buf.readUInt16BE(offset + 2);
    if (len < 2) break;
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      const height = buf.readUInt16BE(offset + 5);
      const width = buf.readUInt16BE(offset + 7);
      if (!width || !height) return null;
      return { format: 'jpeg', width, height };
    }
    offset += 2 + len;
  }
  return null;
}

export function parseWebpDimensions(buf) {
  if (buf.length < 30) return null;
  if (buf.subarray(0, 4).toString('ascii') !== 'RIFF') return null;
  if (buf.subarray(8, 12).toString('ascii') !== 'WEBP') return null;
  const chunk = buf.subarray(12, 16).toString('ascii');
  if (chunk === 'VP8X' && buf.length >= 30) {
    const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
    const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
    return { format: 'webp', width, height };
  }
  if (chunk === 'VP8 ' && buf.length >= 30) {
    if (buf[23] === 0x9d && buf[24] === 0x01 && buf[25] === 0x2a) {
      const width = buf.readUInt16LE(26) & 0x3fff;
      const height = buf.readUInt16LE(28) & 0x3fff;
      return { format: 'webp', width, height };
    }
  }
  if (chunk === 'VP8L' && buf.length >= 25 && buf[20] === 0x2f) {
    const b1 = buf[21], b2 = buf[22], b3 = buf[23], b4 = buf[24];
    const width = 1 + (((b2 & 0x3f) << 8) | b1);
    const height = 1 + (((b4 & 0x0f) << 10) | (b3 << 2) | ((b2 & 0xc0) >> 6));
    return { format: 'webp', width, height };
  }
  return null;
}

export function parseImageDimensions(buf) {
  return parsePngDimensions(buf) || parseJpegDimensions(buf) || parseWebpDimensions(buf);
}

export function buildImageWarnings(dims, device = null) {
  const warnings = [];
  if (!dims) {
    warnings.push('Could not parse image dimensions from header.');
    return warnings;
  }
  const { width, height } = dims;
  const ratio = width / height;
  if (Math.min(width, height) < 300) {
    warnings.push(`Low resolution (${width}x${height}); verify sharpness or reject.`);
  }
  if (device === 'iphone' && ratio > 1.2) {
    warnings.push(`Landscape ratio (${ratio.toFixed(2)}) for iphone target; may be a promo banner.`);
  }
  if (device === 'ipad' && ratio < 0.55) {
    warnings.push(`Tall portrait ratio (${ratio.toFixed(2)}) for ipad target; check framing.`);
  }
  if (ratio > 2.4 || ratio < 0.35) {
    warnings.push(`Unusual aspect ratio (${ratio.toFixed(2)}); inspect for promo collage/frame.`);
  }
  return warnings;
}

export function filterAndNormalizeItunes(payload, { device = 'iphone', maxImages = 2, maxTotal = MAX_IMAGES_PER_RUN } = {}) {
  const results = Array.isArray(payload?.results) ? payload.results : [];
  const capPerApp = Math.max(1, Math.min(Number(maxImages) || 2, MAX_IMAGES_PER_RUN));
  const capTotal = Math.max(1, Math.min(Number(maxTotal) || MAX_IMAGES_PER_RUN, MAX_IMAGES_PER_RUN));
  const key = device === 'ipad' ? 'ipadScreenshotUrls' : 'screenshotUrls';
  const items = [];

  for (const app of results) {
    if (items.length >= capTotal) break;
    const urls = Array.isArray(app?.[key]) ? app[key] : [];
    const safeSlug = slugify(app?.trackName || app?.bundleId || 'app');
    let count = 0;
    for (const u of urls) {
      if (count >= capPerApp || items.length >= capTotal) break;
      if (typeof u !== 'string' || !u.startsWith('https://')) continue;
      count++;
      let ext = '.png';
      try {
        const parsed = path.extname(new URL(u).pathname).toLowerCase();
        if (VALID_EXTS.has(parsed)) ext = parsed;
      } catch {
        ext = '.png';
      }
      items.push({
        id: `${safeSlug}-${count}`,
        name: app.trackName || safeSlug,
        slug: safeSlug,
        index: count,
        imageUrl: u,
        appUrl: typeof app.trackViewUrl === 'string' && app.trackViewUrl.startsWith('https://') ? app.trackViewUrl : null,
        bundleId: app.bundleId || null,
        device,
        fileName: `${safeSlug}-${count}${ext}`,
      });
    }
  }
  return items;
}

function readManifest(outDir) {
  const manifestPath = path.join(outDir, 'manifest.json');
  if (!fs.existsSync(manifestPath)) {
    return { schema_version: 1, updated_at: new Date().toISOString().slice(0, 10), entries: [] };
  }
  const parsed = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  if (!Array.isArray(parsed.entries)) parsed.entries = [];
  return parsed;
}

function writeManifest(outDir, manifest) {
  fs.mkdirSync(outDir, { recursive: true });
  manifest.updated_at = new Date().toISOString().slice(0, 10);
  const manifestPath = path.join(outDir, 'manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
  return manifestPath;
}

function upsertEntry(manifest, entry) {
  const idx = manifest.entries.findIndex((e) => e.id === entry.id || e.file === entry.file);
  if (idx >= 0) manifest.entries[idx] = { ...manifest.entries[idx], ...entry };
  else manifest.entries.push(entry);
}

async function fetchWithLimits(url, { accept = '*/*' } = {}) {
  validateHttpsUrl(url);
  const res = await fetch(url, {
    headers: { accept, 'user-agent': 'app-skills-fetch-references/1.0' },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    redirect: 'follow',
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${url}`);
  }
  const contentLen = Number(res.headers.get('content-length') || 0);
  if (contentLen > MAX_FILE_BYTES) {
    throw new Error(`Response exceeds max size (${MAX_FILE_BYTES} bytes): ${url}`);
  }
  const ab = await res.arrayBuffer();
  const buf = Buffer.from(ab);
  if (buf.length > MAX_FILE_BYTES) {
    throw new Error(`Downloaded payload exceeds max size (${MAX_FILE_BYTES} bytes): ${url}`);
  }
  return { buf, contentType: res.headers.get('content-type') || '' };
}

function cmdCatalog(flags) {
  const catalog = loadCatalog(flags.catalog || DEFAULT_CATALOG_PATH);
  const surfaces = typeof flags.surfaces === 'string'
    ? flags.surfaces.split(',').map((s) => s.trim()).filter(Boolean)
    : [];
  const res = queryCatalog(catalog, {
    archetype: typeof flags.archetype === 'string' ? flags.archetype : undefined,
    surfaces,
    includeUserUpload: Boolean(flags['include-user-upload']),
  });

  if (flags.format === 'json') {
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  console.log(`Archetype: ${res.archetype || '(all)'} | Surfaces: ${res.surfaces.join(', ') || '(all)'}`);
  if (res.excluded_user_upload_count > 0) {
    console.log(`Excluded user-upload sources (${res.excluded_user_upload_count}): ${res.excluded_user_upload_ids.join(', ')} (pass --include-user-upload to show)`);
  }
  console.log('');
  console.log('| ID | Tier | Categories | Quality Gate | URL |');
  console.log('| --- | --- | --- | --- | --- |');
  for (const s of res.sources) {
    console.log(`| ${s.id} | ${s.access_tier} | ${(s.categories || []).join(', ')} | ${s.quality_gate || '-'} | ${s.url} |`);
  }
}

async function cmdItunes(flags) {
  const term = typeof flags.term === 'string' ? flags.term.trim() : '';
  if (!term) throw new Error('itunes requires --term="<query>"');
  const country = typeof flags.country === 'string' ? flags.country.trim().toLowerCase() : 'us';
  const limit = Math.max(1, Math.min(Number(flags.limit) || 5, 10));
  const device = flags.device === 'ipad' ? 'ipad' : 'iphone';
  const maxImages = Math.max(1, Math.min(Number(flags['max-images']) || 2, MAX_IMAGES_PER_RUN));
  const outDir = path.resolve(typeof flags.out === 'string' ? flags.out : DEFAULT_OUT_DIR);
  const candidatesDir = path.join(outDir, 'candidates');
  fs.mkdirSync(candidatesDir, { recursive: true });

  const searchUrl = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=software&country=${encodeURIComponent(country)}&limit=${limit}`;
  const { buf } = await fetchWithLimits(searchUrl, { accept: 'application/json' });
  const payload = JSON.parse(buf.toString('utf8'));
  const items = filterAndNormalizeItunes(payload, { device, maxImages, maxTotal: MAX_IMAGES_PER_RUN });

  const manifest = readManifest(outDir);
  const downloaded = [];
  for (const item of items) {
    try {
      const img = await fetchWithLimits(item.imageUrl, { accept: 'image/*' });
      const dims = parseImageDimensions(img.buf);
      const ext = dims ? (dims.format === 'jpeg' ? '.jpg' : `.${dims.format}`) : path.extname(item.fileName);
      const fileName = `${item.slug}-${item.index}${ext}`;
      const absPath = path.join(candidatesDir, fileName);
      fs.writeFileSync(absPath, img.buf);
      const warnings = buildImageWarnings(dims, device);
      const entry = {
        id: item.id,
        name: item.name,
        source_id: 'itunes-search-api',
        access_tier: 'auto',
        role: 'candidate',
        url: item.appUrl || item.imageUrl,
        file: `candidates/${fileName}`,
        format: dims ? dims.format : ext.slice(1),
        width: dims ? dims.width : null,
        height: dims ? dims.height : null,
        aspect_ratio: dims ? Number((dims.width / dims.height).toFixed(3)) : null,
        bytes: img.buf.length,
        needs_visual_screening: true,
        warnings,
        selected: false,
        selected_file: null,
        added_at: new Date().toISOString().slice(0, 10),
      };
      upsertEntry(manifest, entry);
      downloaded.push(entry);
    } catch (err) {
      console.error(`warning: skipped ${item.id}: ${err.message}`);
    }
  }
  const manifestPath = writeManifest(outDir, manifest);
  console.log(`downloaded ${downloaded.length}/${items.length} screenshot(s) -> ${manifestPath}`);
}

function cmdRegister(flags) {
  const catalog = loadCatalog(flags.catalog || DEFAULT_CATALOG_PATH);
  const url = typeof flags.url === 'string' ? flags.url.trim() : null;
  const blocked = url ? isUserUploadDomain(url, catalog) : null;

  if (flags.fetch && blocked) {
    throw new Error(`Refusing auto-fetch from user-upload domain "${blocked.name}" (${blocked.url}). Ask the user to upload the screenshot locally and pass --file=<path>.`);
  }
  if (!flags.file || typeof flags.file !== 'string') {
    if (blocked) {
      throw new Error(`Refusing auto-fetch from user-upload domain "${blocked.name}" (${blocked.url}). Pass a local image via --file=<path>.`);
    }
    throw new Error('register requires --file=<path> pointing to a local PNG/JPEG/WebP image');
  }
  if (url) validateHttpsUrl(url);

  const srcFile = path.resolve(flags.file);
  if (!fs.existsSync(srcFile)) {
    throw new Error(`File not found: ${flags.file}`);
  }
  const ext = path.extname(srcFile).toLowerCase();
  if (!VALID_EXTS.has(ext)) {
    throw new Error(`Unsupported image extension "${ext}". Allowed: ${[...VALID_EXTS].join(', ')}`);
  }
  const buf = fs.readFileSync(srcFile);
  if (buf.length > MAX_FILE_BYTES) {
    throw new Error(`File exceeds max size (${MAX_FILE_BYTES} bytes): ${flags.file}`);
  }
  const dims = parseImageDimensions(buf);
  if (!dims) {
    throw new Error(`Invalid or unrecognized image header in ${flags.file}`);
  }

  const outDir = path.resolve(typeof flags.out === 'string' ? flags.out : DEFAULT_OUT_DIR);
  const candidatesDir = path.join(outDir, 'candidates');
  fs.mkdirSync(candidatesDir, { recursive: true });

  const name = typeof flags.name === 'string' && flags.name.trim() ? flags.name.trim() : path.basename(srcFile, ext);
  const sourceId = typeof flags['source-id'] === 'string' && flags['source-id'].trim() ? flags['source-id'].trim() : 'user-upload';
  const catalogEntry = (catalog.sources || []).find((s) => s.id === sourceId);
  const role = typeof flags.role === 'string' && flags.role.trim() ? flags.role.trim() : 'candidate';
  const slug = slugify(flags.id || name);

  let relFile;
  const normalizedSrc = path.normalize(srcFile);
  const normalizedOut = path.normalize(outDir) + path.sep;
  if (normalizedSrc.startsWith(normalizedOut)) {
    relFile = path.relative(outDir, srcFile).replace(/\\/g, '/');
  } else {
    const destName = `${slug}${ext}`;
    const destPath = path.join(candidatesDir, destName);
    fs.copyFileSync(srcFile, destPath);
    relFile = `candidates/${destName}`;
  }

  const manifest = readManifest(outDir);
  const entry = {
    id: slug,
    name,
    source_id: sourceId,
    access_tier: catalogEntry ? catalogEntry.access_tier : 'user-upload',
    role,
    url,
    file: relFile,
    format: dims.format,
    width: dims.width,
    height: dims.height,
    aspect_ratio: Number((dims.width / dims.height).toFixed(3)),
    bytes: buf.length,
    needs_visual_screening: true,
    warnings: buildImageWarnings(dims),
    selected: false,
    selected_file: null,
    added_at: new Date().toISOString().slice(0, 10),
  };
  upsertEntry(manifest, entry);
  const manifestPath = writeManifest(outDir, manifest);
  console.log(`registered ${entry.id} (${dims.width}x${dims.height} ${dims.format}) -> ${manifestPath}`);
}

function cmdPromote(flags) {
  const outDir = path.resolve(typeof flags.out === 'string' ? flags.out : DEFAULT_OUT_DIR);
  const id = typeof flags.id === 'string' ? flags.id.trim() : '';
  const fileArg = typeof flags.file === 'string' ? flags.file.trim() : '';
  const slot = typeof flags.slot === 'string' ? flags.slot.trim().toUpperCase() : null;
  if (!id && !fileArg) {
    throw new Error('promote requires --id=<entry-id> or --file=<path>');
  }

  const manifest = readManifest(outDir);
  const fileBase = fileArg ? path.basename(fileArg) : '';
  const fileNorm = fileArg ? fileArg.replace(/\\/g, '/') : '';
  const entry = manifest.entries.find((e) => {
    if (id && e.id === id) return true;
    if (fileArg && (e.file === fileNorm || path.basename(e.file) === fileBase)) return true;
    return false;
  });
  if (!entry) {
    throw new Error(`Candidate not found in manifest: ${id || fileArg}`);
  }

  const srcPath = path.join(outDir, entry.file);
  if (!fs.existsSync(srcPath)) {
    throw new Error(`Candidate file missing on disk: ${srcPath}`);
  }
  const selectedDir = path.join(outDir, 'selected');
  fs.mkdirSync(selectedDir, { recursive: true });
  const destName = path.basename(entry.file);
  const destPath = path.join(selectedDir, destName);
  fs.copyFileSync(srcPath, destPath);

  entry.selected = true;
  entry.selected_file = `selected/${destName}`;
  if (slot) entry.slot = slot;
  const manifestPath = writeManifest(outDir, manifest);
  console.log(`promoted ${entry.id} -> ${entry.selected_file}${slot ? ` (${slot})` : ''} (${manifestPath})`);
}

async function main() {
  const { command, flags } = parseArgs(process.argv.slice(2));
  switch (command) {
    case 'catalog':
      cmdCatalog(flags);
      break;
    case 'itunes':
      await cmdItunes(flags);
      break;
    case 'register':
      cmdRegister(flags);
      break;
    case 'promote':
      cmdPromote(flags);
      break;
    default:
      console.error('usage: fetch-references.mjs <catalog|itunes|register|promote> [options]');
      process.exit(2);
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  main().catch((err) => {
    console.error(`error: ${err.message}`);
    process.exit(1);
  });
}
