import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile, spawnSync } from 'node:child_process';
import { promisify } from 'node:util';
import { capturePublicPage } from '../skills/app-design/scripts/reference-browser.mjs';
import { fileURLToPath } from 'node:url';
import {
  buildImageWarnings,
  itunesSearchUrl,
  filterAndNormalizeItunes,
  isPrivateOrLocalHost,
  parseImageDimensions,
  sanitizeMetadataText,
  slugify,
  validateHttpsUrl,
} from '../skills/app-design/scripts/fetch-references.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const script = path.resolve(here, '..', 'skills', 'app-design', 'scripts', 'fetch-references.mjs');
const catalogPath = path.resolve(here, '..', 'skills', 'app-design', 'references', 'source-catalog.json');

function makeMiniPng(width, height) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(25);
  ihdr.writeUInt32BE(13, 0);
  ihdr.write('IHDR', 4, 'ascii');
  ihdr.writeUInt32BE(width, 8);
  ihdr.writeUInt32BE(height, 12);
  ihdr[16] = 8; // bit depth
  ihdr[17] = 6; // color type RGBA
  return Buffer.concat([sig, ihdr]);
}

function makeMiniJpeg(width, height) {
  // Minimal SOI + SOF0 marker header for pure dimension parsing
  const buf = Buffer.alloc(13);
  buf[0] = 0xff; buf[1] = 0xd8; // SOI
  buf[2] = 0xff; buf[3] = 0xc0; // SOF0
  buf.writeUInt16BE(9, 4); // length
  buf[6] = 8; // precision
  buf.writeUInt16BE(height, 7);
  buf.writeUInt16BE(width, 9);
  buf[11] = 3; // components
  buf[12] = 0;
  return buf;
}

function runCli(args) {
  return spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
}

test('source-catalog.json schema is valid and covers all PRD archetypes', () => {
  const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  assert.equal(catalog.schema_version, 1);

  const requiredArchetypes = [
    'mobile-local-db',
    'mobile-fullstack',
    'client-only-web',
    'fullstack-web',
    'desktop',
    'cli-api',
    'hybrid',
  ];
  for (const arch of requiredArchetypes) {
    assert.ok(Array.isArray(catalog.archetype_map[arch]), `missing archetype_map.${arch}`);
    assert.ok(catalog.archetype_map[arch].length > 0, `empty archetype_map.${arch}`);
  }

  const validTiers = new Set(['auto', 'public-browse', 'limited-preview', 'user-upload']);
  const seenIds = new Set();
  for (const src of catalog.sources) {
    assert.ok(src.id && typeof src.id === 'string', 'source missing id');
    assert.ok(!seenIds.has(src.id), `duplicate source id: ${src.id}`);
    seenIds.add(src.id);
    assert.ok(validTiers.has(src.access_tier), `invalid access_tier for ${src.id}: ${src.access_tier}`);
    assert.ok(src.url.startsWith('https://'), `non-HTTPS url for ${src.id}: ${src.url}`);
    assert.ok(Array.isArray(src.categories) && src.categories.length > 0, `missing categories for ${src.id}`);
  }

  // Verified facts
  const saasui = catalog.sources.find((s) => s.id === 'saasui');
  assert.equal(saasui?.url, 'https://www.saasui.design');
  const screenlane = catalog.sources.find((s) => s.id === 'screenlane');
  assert.equal(screenlane?.access_tier, 'user-upload');
  assert.equal(screenlane?.status, 'redirected');
});

test('catalog subcommand filters by archetype/surfaces and hides user-upload by default', () => {
  const fullstack = runCli(['catalog', '--archetype=fullstack-web', '--surfaces=landing,email', '--format=json']);
  assert.equal(fullstack.status, 0, fullstack.stderr);
  const fsJson = JSON.parse(fullstack.stdout);
  assert.ok(fsJson.sources.some((s) => s.id === 'saasinterface'));
  assert.ok(fsJson.sources.some((s) => s.id === 'reallygoodemails'));
  assert.ok(fsJson.sources.some((s) => s.id === 'land-book'));
  assert.ok(!fsJson.sources.some((s) => s.access_tier === 'user-upload'));
  assert.ok(fsJson.excluded_user_upload_count >= 2);

  const withUploads = runCli(['catalog', '--archetype=mobile-local-db', '--include-user-upload', '--format=json']);
  assert.equal(withUploads.status, 0, withUploads.stderr);
  const mobJson = JSON.parse(withUploads.stdout);
  assert.ok(mobJson.sources.some((s) => s.id === 'itunes-search-api'));
  assert.ok(mobJson.sources.some((s) => s.id === 'mobbin'));
  assert.equal(mobJson.excluded_user_upload_count, 0);

  for (const arch of ['desktop', 'cli-api', 'hybrid']) {
    const r = runCli(['catalog', `--archetype=${arch}`, '--format=json']);
    assert.equal(r.status, 0, `${arch}: ${r.stderr}`);
    const parsed = JSON.parse(r.stdout);
    assert.ok(parsed.sources.length > 0, `no sources for ${arch}`);
  }
});

test('register subcommand parses PNG dimensions and guards against invalid inputs and user-upload auto-fetch', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fref-reg-'));
  const outDir = path.join(tmp, 'refs');
  const pngPath = path.join(tmp, 'toast-pos.png');
  fs.writeFileSync(pngPath, makeMiniPng(1170, 2532));

  const ok = runCli([
    'register',
    `--file=${pngPath}`,
    '--source-id=mobbin',
    '--name=Toast POS',
    '--role=domain-peer',
    '--url=https://mobbin.com/apps/toast',
    `--out=${outDir}`,
  ]);
  assert.equal(ok.status, 0, ok.stderr);
  const manifest = JSON.parse(fs.readFileSync(path.join(outDir, 'manifest.json'), 'utf8'));
  assert.equal(manifest.entries.length, 1);
  assert.equal(manifest.entries[0].width, 1170);
  assert.equal(manifest.entries[0].height, 2532);
  assert.equal(manifest.entries[0].format, 'png');
  assert.equal(manifest.entries[0].access_tier, 'user-upload');
  assert.equal(manifest.entries[0].selected, false);
  assert.ok(fs.existsSync(path.join(outDir, manifest.entries[0].file)));

  const missing = runCli(['register', `--file=${path.join(tmp, 'nope.png')}`, `--out=${outDir}`]);
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /File not found/);

  const badExt = path.join(tmp, 'notes.txt');
  fs.writeFileSync(badExt, 'hello');
  const extErr = runCli(['register', `--file=${badExt}`, `--out=${outDir}`]);
  assert.equal(extErr.status, 1);
  assert.match(extErr.stderr, /Unsupported image extension/);

  const blocked = runCli(['register', '--url=https://mobbin.com/apps/demo', `--out=${outDir}`]);
  assert.equal(blocked.status, 1);
  assert.match(blocked.stderr, /Refusing auto-fetch from user-upload domain/);
});

test('promote subcommand copies candidate to selected/ and updates manifest', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fref-pro-'));
  const outDir = path.join(tmp, 'refs');
  const pngPath = path.join(tmp, 'linear.png');
  fs.writeFileSync(pngPath, makeMiniPng(1440, 900));

  const reg = runCli(['register', `--file=${pngPath}`, '--source-id=linear', '--name=Linear App', `--out=${outDir}`]);
  assert.equal(reg.status, 0, reg.stderr);

  const pro = runCli(['promote', '--id=linear-app', '--slot=R1', `--out=${outDir}`]);
  assert.equal(pro.status, 0, pro.stderr);

  const manifest = JSON.parse(fs.readFileSync(path.join(outDir, 'manifest.json'), 'utf8'));
  const entry = manifest.entries.find((e) => e.id === 'linear-app');
  assert.equal(entry.selected, true);
  assert.equal(entry.slot, 'R1');
  assert.equal(entry.selected_file, 'selected/linear-app.png');
  assert.ok(fs.existsSync(path.join(outDir, entry.selected_file)));
});

test('itunes parser/filter, slugify, jpeg dimensions, and image warnings work deterministically', () => {
  const mockPayload = {
    results: [
      {
        trackName: 'Kasir Pintar® POS!',
        bundleId: 'com.example.kasir',
        trackViewUrl: 'https://apps.apple.com/id/app/kasir/id1',
        screenshotUrls: [
          'https://is1-ssl.mzstatic.com/a.png',
          'https://is1-ssl.mzstatic.com/b.png',
          'https://is1-ssl.mzstatic.com/c.png',
        ],
        ipadScreenshotUrls: [
          'https://is1-ssl.mzstatic.com/ipad-1.jpg',
        ],
      },
      {
        trackName: 'Insecure App',
        screenshotUrls: ['http://insecure.example.com/a.png'],
      },
    ],
  };

  assert.equal(slugify('Kasir Pintar® POS!'), 'kasir-pintar-pos');

  const iphone = filterAndNormalizeItunes(mockPayload, { device: 'iphone', maxImages: 2 });
  assert.equal(iphone.length, 2);
  assert.equal(iphone[0].fileName, 'kasir-pintar-pos-1.png');
  assert.equal(iphone[1].fileName, 'kasir-pintar-pos-2.png');

  const ipad = filterAndNormalizeItunes(mockPayload, { device: 'ipad', maxImages: 2 });
  assert.equal(ipad.length, 1);
  assert.equal(ipad[0].fileName, 'kasir-pintar-pos-1.jpg');

  const jpgDims = parseImageDimensions(makeMiniJpeg(1024, 768));
  assert.deepEqual(jpgDims, { format: 'jpeg', width: 1024, height: 768 });

  const landscapeWarn = buildImageWarnings({ width: 1600, height: 900 }, 'iphone');
  assert.ok(landscapeWarn.some((w) => /Landscape ratio/.test(w)));

  const lowResWarn = buildImageWarnings({ width: 200, height: 400 }, 'iphone');
  assert.ok(lowResWarn.some((w) => /Low resolution/.test(w)));
});

test('need queries cap each stage, filter gated sources and fall back without repeats', () => {
  const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  const ids = new Set(catalog.sources.map((source) => source.id));
  for (const group of Object.values(catalog.needs)) {
    for (const id of [...group.primary, ...group.secondary]) assert.ok(ids.has(id), id);
  }
  for (const [need, platform] of [['pos-retail', 'mobile-general'], ['analytics-dashboard', 'web-general']]) {
    const seen = new Set();
    for (const stage of ['primary', 'secondary', 'general']) {
      const res = runCli(['catalog', `--need=${need}`, '--surfaces=forms-complex-controls,components-ui-kit',
        `--platform=${platform}`, `--stage=${stage}`, '--format=json']);
      assert.equal(res.status, 0, res.stderr);
      const { sources } = JSON.parse(res.stdout);
      assert.ok(sources.length <= 8);
      if (stage === 'primary' || stage === 'general') assert.ok(sources.length > 0);
      for (const source of sources) {
        assert.notEqual(source.access_tier, 'user-upload');
        assert.ok(!seen.has(source.id), source.id);
        seen.add(source.id);
      }
    }
  }
  assert.match(runCli(['catalog', '--need=unknown', '--platform=web-general']).stderr, /Unknown need/);
});

test('iTunes requires the project region and normalizes case in the Apple query', () => {
  const url = new URL(itunesSearchUrl('kasir & stok', 'ID', 3));
  assert.equal(url.searchParams.get('country'), 'id');
  assert.equal(url.searchParams.get('term'), 'kasir & stok');
  assert.match(runCli(['itunes', '--term=kasir']).stderr, /requires --country/);
  assert.throws(() => itunesSearchUrl('kasir', 'id-ID', 3), /two-letter SPEC region/);
});

test('public capture stops before taking a screenshot on gated and failed pages', async () => {
  for (const gate of [
    { status: 403 }, { url: 'https://example.com/sign-in' }, { heading: 'Sign in' },
    { text: 'Subscribe to continue' }, { challenge: true }, { title: 'Vercel Security Checkpoint' },
  ]) {
    const page = {
      async route() {},
      url: () => gate.url || 'https://example.com/demo',
      async goto() { return { status: () => gate.status || 200, ok: () => !gate.status }; },
      async evaluate() { return gate; },
      async screenshot() { assert.fail('A gated view must never be captured'); },
    };
    await assert.rejects(capturePublicPage(page, 'https://example.com/demo'), /Stopped at public capture gate/);
  }
});

test('concurrent same-name uploads preserve separate images and reject explicit ID conflicts', async (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fref-collision-'));
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  const out = path.join(tmp, 'refs');
  const inputs = [600, 700].map((width) => {
    const dir = path.join(tmp, String(width));
    fs.mkdirSync(dir);
    const input = path.join(dir, 'sample.png');
    fs.writeFileSync(input, makeMiniPng(width, 800));
    return input;
  });
  await Promise.all(inputs.map((input) => promisify(execFile)(process.execPath,
    [script, 'register', `--file=${input}`, `--out=${out}`])));
  const manifestPath = path.join(out, 'manifest.json');
  const before = fs.readFileSync(manifestPath, 'utf8');
  const entries = JSON.parse(before).entries;
  assert.deepEqual(entries.map((entry) => entry.id).sort(), ['sample', 'sample-2']);
  assert.deepEqual(entries.map((entry) => parseImageDimensions(fs.readFileSync(path.join(out, entry.file))).width).sort(), [600, 700]);
  const result = runCli(['register', `--file=${inputs[0]}`, `--out=${out}`, '--id=SAMPLE']);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /ID already exists/);
  assert.equal(fs.readFileSync(manifestPath, 'utf8'), before);
});

test('capture --batch validates public-browse sources, array bounds, and viewport before launching browser', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fref-batch-'));
  try {
    const emptyFile = path.join(tmp, 'empty.json');
    fs.writeFileSync(emptyFile, '[]');
    const emptyRes = runCli(['capture', `--batch=${emptyFile}`]);
    assert.equal(emptyRes.status, 1);
    assert.match(emptyRes.stderr, /1–10 items/);

    const gatedFile = path.join(tmp, 'gated.json');
    fs.writeFileSync(gatedFile, JSON.stringify([{ source_id: 'mobbin', url: 'https://mobbin.com/apps/demo' }]));
    const gatedRes = runCli(['capture', `--batch=${gatedFile}`]);
    assert.equal(gatedRes.status, 1);
    assert.match(gatedRes.stderr, /public-browse source_id/);

    const badVpFile = path.join(tmp, 'vp.json');
    fs.writeFileSync(badVpFile, JSON.stringify([{ source_id: 'linear', viewport: 'watch' }]));
    const vpRes = runCli(['capture', `--batch=${badVpFile}`]);
    assert.equal(vpRes.status, 1);
    assert.match(vpRes.stderr, /invalid viewport/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('validateHttpsUrl blocks private/local hosts and sanitizeMetadataText strips control/bidi chars', () => {
  for (const host of ['localhost', '127.0.0.1', '10.0.0.1', '192.168.1.5', '172.16.0.1', '169.254.169.254', '[::1]', 'intranet.local']) {
    assert.equal(isPrivateOrLocalHost(host), true, `expected blocked host: ${host}`);
    assert.throws(() => validateHttpsUrl(`https://${host}/shot.png`), /Blocked local or private host/);
  }
  assert.equal(isPrivateOrLocalHost('is1-ssl.mzstatic.com'), false);
  assert.equal(validateHttpsUrl('https://is1-ssl.mzstatic.com/a.png').hostname, 'is1-ssl.mzstatic.com');
  assert.equal(sanitizeMetadataText('App\u202E\u200B  Name\n\tDemo'), 'App Name Demo');
});

test('contact-sheet trims --ids and rejects unknown candidate IDs', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fref-cs-'));
  try {
    fs.writeFileSync(path.join(tmp, 'manifest.json'), JSON.stringify({ schema_version: 1, entries: [] }));
    const res = runCli(['contact-sheet', '--ids= alpha , beta ', `--out=${tmp}`]);
    assert.equal(res.status, 1);
    assert.match(res.stderr, /Candidate not found: alpha/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
