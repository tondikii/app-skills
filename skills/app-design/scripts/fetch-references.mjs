#!/usr/bin/env node
// Visual reference catalog lookup, iTunes screenshot fetch, local upload registration, and promotion helper.
// Node >= 18. Only browser commands require Playwright.
// Usage:
//   node fetch-references.mjs catalog --need=<id> --surfaces=<ids> --platform=<id> [--stage=primary|secondary|general]
//   node fetch-references.mjs capture --source-id=<id> [--url=<public example>] [--selector=<css>] [--viewport=desktop|mobile]
//   node fetch-references.mjs capture --batch=<json-file|-> [--contact-sheet] [--out=docs/design/references]
//   node fetch-references.mjs contact-sheet [--ids=<ids>]
//   node fetch-references.mjs catalog --archetype=<name> [--surfaces=a,b] [--include-user-upload] [--format=table|json]
//   node fetch-references.mjs itunes --term="<query>" --country=<SPEC region> [--limit=5] [--device=iphone|ipad] [--max-images=2] [--out=docs/design/references]
//   node fetch-references.mjs register --file=<path> --source-id=<id> --name="<Product>" [--role=domain-peer] [--url="https://..."] [--out=docs/design/references]
//   node fetch-references.mjs promote (--id=<id> | --file=<path>) [--slot=R1] [--out=docs/design/references]

import { randomUUID } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openBrowser, capturePublicPage, makeContactSheets } from './reference-browser.mjs';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_CATALOG_PATH = path.resolve(SCRIPT_DIR, '..', 'references', 'source-catalog.json');
const DEFAULT_OUT_DIR = 'docs/design/references';
const TIER_ORDER = { auto: 0, 'public-browse': 1, 'limited-preview': 2, 'user-upload': 3 };
const VALID_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_IMAGES_PER_RUN = 12;
const FETCH_TIMEOUT_MS = 15000;
const MAX_REDIRECTS = 5;
const UNSAFE_UNICODE_RE = /[\u0000-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]+/g;

export function sanitizeMetadataText(value, maxLen = 160) {
  return String(value ?? '')
    .replace(UNSAFE_UNICODE_RE, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function resolveContainedPath(baseDir, relPath) {
  const root = path.resolve(baseDir);
  if (typeof relPath !== 'string' || !relPath || path.isAbsolute(relPath)) {
    throw new Error(`Invalid relative path: ${relPath}`);
  }
  const resolved = path.resolve(root, relPath);
  const rel = path.relative(root, resolved);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`Path escapes output directory: ${relPath}`);
  }
  return resolved;
}

export function isPrivateOrLocalHost(hostname) {
  const host = String(hostname || '').toLowerCase().replace(/^\[|\]$/g, '').replace(/\.$/, '');
  if (!host) return true;
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')) return true;
  const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const [a, b] = [Number(ipv4[1]), Number(ipv4[2])];
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
  }
  if (host.includes(':')) {
    if (host === '::' || host === '::1') return true;
    if (host.startsWith('fe80:') || host.startsWith('fc') || host.startsWith('fd')) return true;
    const mapped = host.match(/^::ffff:(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})$/);
    if (mapped) return isPrivateOrLocalHost(mapped[1]);
    if (host.startsWith('::ffff:')) return true;
  }
  return false;
}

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
  if (isPrivateOrLocalHost(u.hostname)) {
    throw new Error(`Blocked local or private host: ${u.hostname}`);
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

export function queryNeeds(catalog, { need, surfaces = [], platform, stage = 'primary', includeUserUpload = false }) {
  const needs = catalog.needs || {};
  if (!platform) throw new Error('Need-based lookup requires --platform=<id>');
  for (const id of [need, ...surfaces, platform].filter(Boolean)) {
    if (!Object.hasOwn(needs, id)) throw new Error(`Unknown need, surface or platform "${id}"`);
  }
  if (!['primary', 'secondary', 'general'].includes(stage)) throw new Error(`Unknown stage "${stage}"`);

  const general = needs[platform];
  const groups = [...new Set([need, ...surfaces].filter(Boolean))].map((id) => needs[id]);
  const targeted = groups.length ? groups : [general];
  const byId = new Map(catalog.sources.map((source) => [source.id, source]));
  const eligible = (id) => byId.has(id) && (includeUserUpload || byId.get(id).access_tier !== 'user-upload');
  const take = (ids, seen = []) => [...new Set(ids)].filter((id) => eligible(id) && !seen.includes(id)).slice(0, 8);
  const primary = take(targeted.flatMap((group) => group.primary));
  const secondary = take(targeted.flatMap((group) => group.secondary), primary);
  const ids = stage === 'primary' ? primary : stage === 'secondary' ? secondary :
    take([...general.primary, ...general.secondary], [...primary, ...secondary]);
  return { need: need || null, surfaces, platform, stage,
    itunes_terms: [...new Set(targeted.flatMap((group) => group.itunes_terms || []))],
    sources: ids.map((id) => byId.get(id)),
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
        name: sanitizeMetadataText(app.trackName || safeSlug),
        slug: safeSlug,
        index: count,
        imageUrl: u,
        appUrl: typeof app.trackViewUrl === 'string' && app.trackViewUrl.startsWith('https://') ? app.trackViewUrl : null,
        bundleId: app.bundleId ? sanitizeMetadataText(app.bundleId, 120) : null,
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
  const temporary = path.join(outDir, `.manifest-${randomUUID()}.tmp`);
  try {
    fs.writeFileSync(temporary, JSON.stringify(manifest, null, 2) + '\n', { flag: 'wx' });
    fs.renameSync(temporary, manifestPath);
  } finally {
    fs.rmSync(temporary, { force: true });
  }
  return manifestPath;
}

async function withManifestLock(outDir, action) {
  fs.mkdirSync(outDir, { recursive: true });
  const lock = path.join(outDir, '.manifest.lock');
  const deadline = Date.now() + 5000;
  for (;;) {
    try {
      fs.mkdirSync(lock);
      break;
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
      if (Date.now() >= deadline) throw new Error(`Manifest lock is busy: ${lock}. Remove the empty directory only after confirming the writer exited.`);
      await delay(50);
    }
  }
  try {
    return action(readManifest(outDir));
  } finally {
    fs.rmdirSync(lock);
  }
}

async function saveCandidate(outDir, { baseId, explicit = false, buf, dims, metadata, device }) {
  const ext = dims.format === 'jpeg' ? 'jpg' : dims.format;
  const candidatesDir = path.join(outDir, 'candidates');
  return withManifestLock(outDir, (manifest) => {
    fs.mkdirSync(candidatesDir, { recursive: true });
    const used = (id) => manifest.entries.some((entry) =>
      entry.id.toLowerCase() === id || path.basename(entry.file, path.extname(entry.file)).toLowerCase() === id)
      || fs.existsSync(path.join(candidatesDir, `${id}.${ext}`));
    if (explicit && used(baseId)) throw new Error(`Candidate ID already exists: ${baseId}`);
    let id = baseId;
    for (let suffix = 2; used(id); suffix++) id = `${baseId}-${suffix}`;
    const file = `candidates/${id}.${ext}`;
    const entry = {
      id, ...metadata, file, ...dims,
      aspect_ratio: Number((dims.width / dims.height).toFixed(3)),
      bytes: buf.length, needs_visual_screening: true, warnings: buildImageWarnings(dims, device),
      selected: false, selected_file: null, added_at: new Date().toISOString().slice(0, 10),
    };
    const destination = path.join(outDir, file);
    const fd = fs.openSync(destination, 'wx');
    try {
      try {
        fs.writeFileSync(fd, buf);
      } finally {
        fs.closeSync(fd);
      }
      manifest.entries.push(entry);
      writeManifest(outDir, manifest);
    } catch (error) {
      fs.rmSync(destination, { force: true });
      throw error;
    }
    return entry;
  });
}

async function fetchWithLimits(url, { accept = '*/*', checkUrl = null } = {}) {
  let current = validateHttpsUrl(url).href;
  checkUrl?.(current);
  let res;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    res = await fetch(current, {
      headers: { accept, 'user-agent': 'app-skills-fetch-references/1.0' },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      redirect: 'manual',
    });
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location');
      if (!loc) throw new Error(`Redirect without Location header from ${current}`);
      if (hop === MAX_REDIRECTS) throw new Error(`Too many redirects fetching ${url}`);
      current = validateHttpsUrl(new URL(loc, current).href).href;
      checkUrl?.(current);
      continue;
    }
    break;
  }
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${current}`);
  }
  const contentLen = Number(res.headers.get('content-length') || 0);
  if (contentLen > MAX_FILE_BYTES) {
    throw new Error(`Response exceeds max size (${MAX_FILE_BYTES} bytes): ${current}`);
  }
  const ab = await res.arrayBuffer();
  const buf = Buffer.from(ab);
  if (buf.length > MAX_FILE_BYTES) {
    throw new Error(`Downloaded payload exceeds max size (${MAX_FILE_BYTES} bytes): ${current}`);
  }
  return { buf, contentType: res.headers.get('content-type') || '' };
}

function cmdCatalog(flags) {
  const catalog = loadCatalog(flags.catalog || DEFAULT_CATALOG_PATH);
  const surfaces = typeof flags.surfaces === 'string'
    ? flags.surfaces.split(',').map((s) => s.trim()).filter(Boolean)
    : [];
  const res = flags.need !== undefined || flags.platform !== undefined || flags.stage !== undefined
    ? queryNeeds(catalog, { need: flags.need, surfaces, platform: flags.platform, stage: flags.stage,
      includeUserUpload: Boolean(flags['include-user-upload']) })
    : queryCatalog(catalog, {
      archetype: typeof flags.archetype === 'string' ? flags.archetype : undefined,
      surfaces,
      includeUserUpload: Boolean(flags['include-user-upload']),
    });

  if (flags.format === 'json') {
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  if (res.stage) {
    console.log(`${res.stage} | ${res.need || res.platform} | ${res.sources.length} sources`);
    for (const source of res.sources) console.log(`${source.id} | ${source.access_tier} | ${source.url}`);
    if (res.itunes_terms.length) console.log(`iTunes terms: ${res.itunes_terms.join(', ')}`);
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

export function itunesSearchUrl(term, country, limit) {
  if (!/^[a-z]{2}$/i.test(country || '')) throw new Error('itunes requires --country=<two-letter SPEC region>');
  return 'https://itunes.apple.com/search?' + new URLSearchParams({
    term, entity: 'software', country: country.toLowerCase(), limit: String(limit),
  });
}

async function runPool(items, concurrency, fn) {
  const results = new Array(items.length);
  const limit = Math.max(1, Math.min(concurrency, items.length || 1));
  let idx = 0;
  const workers = Array.from({ length: limit }, async () => {
    while (idx < items.length) {
      const cur = idx++;
      results[cur] = await fn(items[cur], cur);
    }
  });
  await Promise.all(workers);
  return results;
}

async function cmdItunes(flags) {
  const term = typeof flags.term === 'string' ? flags.term.trim() : '';
  if (!term) throw new Error('itunes requires --term="<query>"');
  const country = typeof flags.country === 'string' ? flags.country.trim().toLowerCase() : '';
  const limit = Math.max(1, Math.min(Number(flags.limit) || 5, 10));
  const device = flags.device === 'ipad' ? 'ipad' : 'iphone';
  const maxImages = Math.max(1, Math.min(Number(flags['max-images']) || 2, MAX_IMAGES_PER_RUN));
  const outDir = path.resolve(typeof flags.out === 'string' ? flags.out : DEFAULT_OUT_DIR);
  const searchUrl = itunesSearchUrl(term, country, limit);
  const { buf } = await fetchWithLimits(searchUrl, { accept: 'application/json' });
  const payload = JSON.parse(buf.toString('utf8'));
  const items = filterAndNormalizeItunes(payload, { device, maxImages, maxTotal: MAX_IMAGES_PER_RUN });

  const fetched = await runPool(items, 4, async (item) => {
    try {
      const img = await fetchWithLimits(item.imageUrl, { accept: 'image/*' });
      const dims = parseImageDimensions(img.buf);
      if (!dims) throw new Error('Response is not a supported screenshot');
      return { item, buf: img.buf, dims };
    } catch (err) {
      console.error(`warning: skipped ${item.id}: ${err.message}`);
      return null;
    }
  });

  const downloaded = [];
  for (const res of fetched) {
    if (!res) continue;
    try {
      const entry = await saveCandidate(outDir, {
        baseId: res.item.id, buf: res.buf, dims: res.dims, device,
        metadata: { name: res.item.name, source_id: 'itunes-search-api', access_tier: 'auto',
          role: 'candidate', url: res.item.appUrl || res.item.imageUrl, country },
      });
      downloaded.push(entry);
    } catch (err) {
      console.error(`warning: skipped ${res.item.id}: ${err.message}`);
    }
  }
  console.log(`downloaded ${downloaded.length}/${items.length} screenshot(s) to ${outDir}`);
}

async function cmdRegister(flags) {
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
  const name = sanitizeMetadataText(typeof flags.name === 'string' && flags.name.trim() ? flags.name.trim() : path.basename(srcFile, ext));
  const sourceId = sanitizeMetadataText(typeof flags['source-id'] === 'string' && flags['source-id'].trim() ? flags['source-id'].trim() : 'user-upload', 80);
  const catalogEntry = (catalog.sources || []).find((s) => s.id === sourceId);
  const role = sanitizeMetadataText(typeof flags.role === 'string' && flags.role.trim() ? flags.role.trim() : 'candidate', 40);
  if (flags.id !== undefined && (typeof flags.id !== 'string' || !flags.id.trim())) {
    throw new Error('--id requires a value');
  }
  const entry = await saveCandidate(outDir, {
    baseId: slugify(flags.id || name), explicit: flags.id !== undefined, buf, dims,
    metadata: { name, source_id: sourceId, access_tier: catalogEntry?.access_tier || 'user-upload', role, url },
  });
  console.log(`registered ${entry.id} (${dims.width}x${dims.height} ${dims.format}) -> ${outDir}`);
}

async function cmdPromote(flags) {
  const outDir = path.resolve(typeof flags.out === 'string' ? flags.out : DEFAULT_OUT_DIR);
  const id = typeof flags.id === 'string' ? flags.id.trim() : '';
  const fileArg = typeof flags.file === 'string' ? flags.file.trim() : '';
  const slot = typeof flags.slot === 'string' ? flags.slot.trim().toUpperCase() : null;
  if (!id && !fileArg) {
    throw new Error('promote requires --id=<entry-id> or --file=<path>');
  }

  await withManifestLock(outDir, (manifest) => {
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

    const srcPath = resolveContainedPath(outDir, entry.file);
    if (!fs.existsSync(srcPath)) {
      throw new Error(`Candidate file missing on disk: ${srcPath}`);
    }
    const selectedDir = path.join(outDir, 'selected');
    fs.mkdirSync(selectedDir, { recursive: true });
    const destName = entry.selected_file ? path.basename(entry.selected_file) : path.basename(entry.file);
    const destPath = resolveContainedPath(selectedDir, destName);
    const created = !fs.existsSync(destPath);
    if (created || !entry.selected_file) fs.copyFileSync(srcPath, destPath, fs.constants.COPYFILE_EXCL);

    entry.selected = true;
    entry.selected_file = `selected/${destName}`;
    if (slot) entry.slot = slot;
    let manifestPath;
    try {
      manifestPath = writeManifest(outDir, manifest);
    } catch (error) {
      if (created) fs.rmSync(destPath, { force: true });
      throw error;
    }
    console.log(`promoted ${entry.id} -> ${entry.selected_file}${slot ? ` (${slot})` : ''} (${manifestPath})`);
  });
}

function browserUrl(rawUrl, catalog) {
  const url = validateHttpsUrl(rawUrl);
  const gated = isUserUploadDomain(rawUrl, catalog);
  if (gated) throw new Error(`Refusing browser capture from user-upload domain "${gated.name}"`);
  return url;
}

async function cmdBrowser(flags, command) {
  const outDir = path.resolve(typeof flags.out === 'string' ? flags.out : DEFAULT_OUT_DIR);
  const catalog = loadCatalog(flags.catalog || DEFAULT_CATALOG_PATH);
  const sheets = command === 'contact-sheet';
  const isBatch = !sheets && typeof flags.batch === 'string';
  const validateUrl = (url) => browserUrl(url, catalog);

  if (isBatch) {
    const raw = flags.batch === '-' ? fs.readFileSync(0, 'utf8') : fs.readFileSync(path.resolve(flags.batch), 'utf8');
    const items = JSON.parse(raw);
    if (!Array.isArray(items) || !items.length || items.length > 10) {
      throw new Error('capture --batch expects a JSON array of 1–10 items');
    }
    const jobs = items.map((item, idx) => {
      const src = catalog.sources.find((entry) => entry.id === item.source_id);
      if (src?.access_tier !== 'public-browse') {
        throw new Error(`batch[${idx}]: requires a public-browse source_id (got "${item.source_id}")`);
      }
      const vp = item.viewport || flags.viewport || 'desktop';
      if (!['desktop', 'mobile'].includes(vp)) throw new Error(`batch[${idx}]: invalid viewport "${vp}"`);
      const targetUrl = validateUrl(item.url || src.url).href;
      if (item.id !== undefined && (typeof item.id !== 'string' || !item.id.trim())) {
        throw new Error(`batch[${idx}]: id must be a non-empty string`);
      }
      return { src, vp, targetUrl, selector: item.selector, name: sanitizeMetadataText(item.name || src.name), id: item.id };
    });

    const browser = await openBrowser();
    try {
      const results = await runPool(jobs, 4, async (job) => {
        const page = await browser.newPage(job.vp === 'mobile'
          ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }
          : { viewport: { width: 1440, height: 900 } });
        try {
          const captured = await capturePublicPage(page, job.targetUrl, { validateUrl, selector: job.selector });
          if (captured.buf.length > MAX_FILE_BYTES) throw new Error('Screenshot exceeds the maximum file size');
          const dims = parsePngDimensions(captured.buf);
          if (!dims) throw new Error('Captured screenshot is not a valid PNG');
          return { job, captured, dims };
        } catch (err) {
          console.error(`warning: skipped ${job.name} (${job.targetUrl}): ${err.message}`);
          return null;
        } finally {
          await page.close();
        }
      });
      const entries = [];
      for (const res of results) {
        if (!res) continue;
        const entry = await saveCandidate(outDir, {
          baseId: slugify(res.job.id || res.job.name), explicit: res.job.id !== undefined, buf: res.captured.buf, dims: res.dims,
          metadata: { name: res.job.name, source_id: res.job.src.id, access_tier: res.job.src.access_tier, role: 'candidate', url: res.captured.url },
        });
        entries.push(entry);
        console.log(`captured ${entry.id} -> ${path.join(outDir, entry.file)}`);
      }
      if (!entries.length) {
        throw new Error(`All ${jobs.length} batch capture(s) failed`);
      }
      console.log(`captured ${entries.length}/${jobs.length} screenshot(s) to ${outDir}`);
      if (flags['contact-sheet']) {
        const sheetPage = await browser.newPage({ viewport: { width: 1440, height: 900 } });
        try {
          await makeContactSheets(sheetPage, outDir, entries);
        } finally {
          await sheetPage.close();
        }
      }
    } finally {
      await browser.close();
    }
    return;
  }

  const source = catalog.sources.find((entry) => entry.id === flags['source-id']);
  const viewport = flags.viewport || 'desktop';
  if (!['desktop', 'mobile'].includes(viewport)) throw new Error('Choose --viewport=desktop or mobile');
  let url;
  let entries;
  if (sheets) {
    const ids = typeof flags.ids === 'string' ? flags.ids.split(',').map((s) => s.trim()).filter(Boolean) : [];
    const manifest = readManifest(outDir);
    entries = ids.length ? ids.map((id) => {
      const entry = manifest.entries.find((candidate) => candidate.id === id);
      if (!entry) throw new Error(`Candidate not found: ${id}`);
      return entry;
    }) : manifest.entries;
    if (!entries.length || entries.length > 10) throw new Error('Choose 1–10 candidates with --ids=<id,...>');
  } else {
    if (source?.access_tier !== 'public-browse') throw new Error('capture requires a public-browse --source-id');
    url = validateUrl(flags.url || source.url).href;
    if (flags.id !== undefined && (typeof flags.id !== 'string' || !flags.id.trim())) {
      throw new Error('--id requires a value');
    }
  }
  const browser = await openBrowser();
  try {
    const page = await browser.newPage(viewport === 'mobile' && !sheets
      ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }
      : { viewport: { width: 1440, height: 900 } });
    if (sheets) {
      await makeContactSheets(page, outDir, entries);
      return;
    }
    const captured = await capturePublicPage(page, url, { validateUrl, selector: flags.selector });
    if (captured.buf.length > MAX_FILE_BYTES) throw new Error('Screenshot exceeds the maximum file size');
    const dims = parsePngDimensions(captured.buf);
    if (!dims) throw new Error('Captured screenshot is not a valid PNG');
    const name = sanitizeMetadataText(flags.name || source.name);
    const entry = await saveCandidate(outDir, {
      baseId: slugify(flags.id || name), explicit: flags.id !== undefined, buf: captured.buf, dims,
      metadata: { name, source_id: source.id, access_tier: source.access_tier, role: 'candidate', url: captured.url },
    });
    console.log(`captured ${entry.id} -> ${path.join(outDir, entry.file)}`);
    if (flags['contact-sheet']) {
      await makeContactSheets(page, outDir, [entry]);
    }
  } finally {
    await browser.close();
  }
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
    case 'capture':
    case 'contact-sheet':
      await cmdBrowser(flags, command);
      break;
    case 'register':
      await cmdRegister(flags);
      break;
    case 'promote':
      await cmdPromote(flags);
      break;
    default:
      console.error('usage: fetch-references.mjs <catalog|itunes|capture|contact-sheet|register|promote> [options]');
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
