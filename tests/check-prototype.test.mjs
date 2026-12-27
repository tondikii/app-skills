import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const template = fs.readFileSync(path.join(root, 'skills/app-design/references/check-prototype.mjs'), 'utf8');

function run({ flows = true, source = 'SCR-01 FLW-01', html = '', controls = true, effect = "assert.ok(await page.locator('main').isVisible());", args = [], pageFile = 'index.html', linkPrefix = null, viewport = 'desktop' } = {}) {
  const dir = fs.mkdtempSync(path.join(root, '.prototype-test-'));
  fs.mkdirSync(path.join(dir, 'docs/design/prototype'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'docs/FLOWS.md'), source);
  fs.writeFileSync(path.join(dir, 'DESIGN.md'), '---\nname: Fixture\n---\n\n# Fixture\n');
  fs.writeFileSync(path.join(dir, 'docs/design/prototype', pageFile), `<!doctype html><html lang="en"><head><title>Fixture</title></head><body><main data-screen="SCR-01" data-state="populated" data-theme="light">${html}</main></body></html>`);
  const captureLink = linkPrefix || (pageFile === 'index.html' ? "index + '?screen=SCR-01&state=populated&theme=light'" : `'docs/design/prototype/${pageFile}?screen=SCR-01&state=populated&theme=light'`);
  let script = template.replace('const captures = [', `const captures = [\n  { link: ${captureLink}, viewport: '${viewport}' },`);
  if (flows) script = script.replace('const flows = [', "const flows = [\n  { id: 'FLW-01', start: captures[0], async run(page) { assert.ok(await page.locator('main').isVisible()); } },");
  if (controls) script = script.replace('const controls = [', `const controls = [\n  { start: captures[0], selector: '#action', async effect(page) { ${effect} } },`);
  const file = path.join(dir, 'docs/design/prototype/check-prototype.mjs');
  fs.writeFileSync(file, script);

  return new Promise((resolve) => {
    const child = spawn(process.execPath, [file, ...args], { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (c) => { stdout += c; });
    child.stderr.on('data', (c) => { stderr += c; });
    const timer = setTimeout(() => child.kill('SIGTERM'), 60000);
    child.on('close', (status) => {
      clearTimeout(timer);
      fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
      resolve({ status, stdout, stderr });
    });
  });
}

test('rejects empty flows and missing screen or flow coverage', { concurrency: true }, async () => {
  const results = await Promise.all([
    run({ flows: false }),
    run({ source: 'SCR-01 SCR-02 FLW-01', args: ['--only=SCR-01-desktop-light.png'] }),
    run({ source: 'SCR-01 FLW-01 FLW-02' }),
  ]);
  const patterns = [/Fill in flow cases/, /Missing screen capture: SCR-02/, /Missing flow case: FLW-02/];
  results.forEach((result, i) => {
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, patterns[i]);
  });
});

test('auto-probes active controls and rejects dead buttons and links', { concurrency: true }, async () => {
  const results = await Promise.all([
    run({ html: '<button id="action">Click</button>', controls: false }),
    run({ html: '<button id="action">Click</button>', controls: true }),
    run({ html: '<a id="action" href="#">Link</a>', controls: false }),
    run({ html: '<a id="action" href="#">Link</a>', controls: true }),
  ]);
  for (const result of results) {
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /No observable effect/);
  }
});

test('accepts working controls via auto-probe and explicit effect, ignores disabled controls, and supports --concurrency=2', { concurrency: true }, async () => {
  const html = '<button id="action" onclick="this.textContent=\'Done\'">Click</button><button id="extra" onclick="this.dataset.ok=\'1\'">Extra</button><button disabled>Disabled</button>';
  const results = await Promise.all([
    run({ html, controls: false, args: ['--concurrency=2'] }),
    run({ html, controls: true, args: ['--concurrency=2'], effect: "assert.equal(await page.locator('#action').innerText(), 'Done');" }),
    run({ html, controls: true, args: ['--only=SCR-01-desktop-light.png'], effect: "assert.equal(await page.locator('#action').innerText(), 'Done');" }),
  ]);
  for (const result of results) assert.equal(result.status, 0, result.stderr + result.stdout);
});

test('supports multi-surface prototype HTML paths and rejects external HTML paths', { concurrency: true }, async () => {
  const [mobile, web, outside] = await Promise.all([
    run({
      pageFile: 'mobile.html',
      viewport: 'mobile',
      controls: false,
      html: '<button style="min-height:44px;min-width:44px" onclick="this.textContent=\'Opened\'">Open</button>',
    }),
    run({
      pageFile: 'web.html',
      flows: false,
      controls: false,
      html: '<p>Web surface</p>',
      args: ['--link=docs/design/prototype/web.html?screen=SCR-01&state=populated&theme=light', '--viewport=desktop'],
    }),
    run({
      flows: false,
      controls: false,
      args: ['--link=docs/design/other/index.html?screen=SCR-01&state=populated&theme=light', '--viewport=desktop'],
    }),
  ]);
  assert.equal(mobile.status, 0, mobile.stderr + mobile.stdout);
  assert.match(mobile.stdout, /PASS SCR-01-mobile-light\.png/);
  assert.equal(web.status, 0, web.stderr + web.stdout);
  assert.match(web.stdout, /PASS SCR-01-desktop-light\.png/);
  assert.notEqual(outside.status, 0);
  assert.match(outside.stderr, /under docs\/design\/prototype/);
});

test('enforces hidden desktop preview chrome at mobile viewport', { concurrency: true }, async () => {
  const mob = ['--link=docs/design/prototype/index.html?screen=SCR-01&state=populated&theme=light', '--viewport=mobile'];
  const [visibleChrome, hiddenChrome] = await Promise.all([
    run({
      flows: false,
      controls: false,
      html: '<div data-preview-chrome>Review toolbar</div><p>App</p>',
      args: mob,
    }),
    run({
      flows: false,
      controls: false,
      html: '<style>@media (max-width: 519px){[data-preview-chrome]{display:none}}</style><div data-preview-chrome>Review toolbar</div><p>App</p>',
      args: mob,
    }),
  ]);
  assert.notEqual(visibleChrome.status, 0);
  assert.match(visibleChrome.stderr, /data-preview-chrome/);
  assert.equal(hiddenChrome.status, 0, hiddenChrome.stderr + hiddenChrome.stdout);
});

test('additional deep link and tablet viewport checks', { concurrency: true }, async () => {
  const [desktop, tablet] = await Promise.all([
    run({ flows: false, controls: false, html: '<button disabled>Disabled</button>', args: ['--link=docs/design/prototype/index.html?screen=SCR-01&state=populated&theme=light', '--viewport=desktop'] }),
    run({ flows: false, controls: false, html: '<p>Tablet view</p>', args: ['--link=docs/design/prototype/index.html?screen=SCR-01&state=populated&theme=light', '--viewport=tablet'] }),
  ]);
  assert.equal(desktop.status, 0, desktop.stderr + desktop.stdout);
  assert.equal(tablet.status, 0, tablet.stderr + tablet.stdout);
  assert.match(tablet.stdout, /PASS SCR-01-tablet-light\.png/);
});

test('rejects overflow, broken images, console errors, and unguarded motion', { concurrency: true }, async () => {
  const base = ['--link=docs/design/prototype/index.html?screen=SCR-01&state=populated&theme=light', '--viewport=desktop'];
  const [overflow, brokenImg, consoleErr, unguardedMotion, guardedMotion] = await Promise.all([
    run({ flows: false, controls: false, html: '<div style="width:2000px">Wide</div>', args: base }),
    run({ flows: false, controls: false, html: '<img src="does-not-exist.png" alt="Missing">', args: base }),
    run({ flows: false, controls: false, html: '<p>OK</p><script>console.error("boom")</script>', args: base }),
    run({ flows: false, controls: false, html: '<style>.box{transition:opacity 300ms ease}</style><div class="box">Move</div>', args: base }),
    run({ flows: false, controls: false, html: '<style>.box{transition:opacity 300ms ease}@media (prefers-reduced-motion: reduce){*{transition-duration:0.01ms!important}}</style><div class="box">Move</div>', args: base }),
  ]);
  assert.notEqual(overflow.status, 0); assert.match(overflow.stderr, /Horizontal overflow/);
  assert.notEqual(brokenImg.status, 0); assert.match(brokenImg.stderr, /Broken images|requestfailed|console\.error/);
  assert.notEqual(consoleErr.status, 0); assert.match(consoleErr.stderr, /console\.error/);
  assert.notEqual(unguardedMotion.status, 0); assert.match(unguardedMotion.stderr, /Unguarded motion/);
  assert.equal(guardedMotion.status, 0, guardedMotion.stderr + guardedMotion.stdout);
});

test('enforces raw control lock, mobile 16px input font, and anti-slop copy checks', { concurrency: true }, async () => {
  const desk = ['--link=docs/design/prototype/index.html?screen=SCR-01&state=populated&theme=light', '--viewport=desktop'];
  const mob = ['--link=docs/design/prototype/index.html?screen=SCR-01&state=populated&theme=light', '--viewport=mobile'];
  const [rawSelect, allowedSelect, smallInput, slopCopy] = await Promise.all([
    run({ flows: false, controls: false, html: '<label for="s">Pick</label><select id="s"><option>A</option></select>', args: desk }),
    run({ flows: false, controls: false, html: '<label for="s">Pick</label><select id="s" data-native-allowed><option>A</option></select>', args: desk }),
    run({ flows: false, controls: false, html: '<label for="i">Name</label><input id="i" style="font-size:12px;min-height:44px;min-width:44px">', args: mob }),
    run({ flows: false, controls: false, html: '<p>Empower your workflow with lorem ipsum</p>', args: desk }),
  ]);
  assert.notEqual(rawSelect.status, 0); assert.match(rawSelect.stderr, /Raw native control/);
  assert.equal(allowedSelect.status, 0, allowedSelect.stderr + allowedSelect.stdout);
  assert.notEqual(smallInput.status, 0); assert.match(smallInput.stderr, /font-size below 16px/);
  assert.notEqual(slopCopy.status, 0); assert.match(slopCopy.stderr, /Placeholder or cliché copy/);
});

test('rejects invalid --concurrency and --only skips untouched views and flows', { concurrency: true }, async () => {
  const badConc = await run({ args: ['--concurrency=0'] });
  assert.notEqual(badConc.status, 0);
  assert.match(badConc.stderr, /positive integer/);

  const dir = fs.mkdtempSync(path.join(root, '.prototype-only-'));
  try {
    fs.mkdirSync(path.join(dir, 'docs/design/prototype'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'docs/FLOWS.md'), 'SCR-01 SCR-02 FLW-01 FLW-02');
    fs.writeFileSync(path.join(dir, 'DESIGN.md'), '---\nname: Fixture\n---\n\n# Fixture\n');
    fs.writeFileSync(
      path.join(dir, 'docs/design/prototype/index.html'),
      `<!doctype html><html lang="en"><head><title>Fixture</title></head><body><main data-screen="SCR-01" data-state="populated" data-theme="light"><p>OK</p></main></body></html>`,
    );
    let script = template
      .replace('const captures = [', "const captures = [\n  { link: index + '?screen=SCR-01&state=populated&theme=light', viewport: 'desktop' },\n  { link: index + '?screen=SCR-02&state=populated&theme=light', viewport: 'desktop' },")
      .replace('const flows = [', "const flows = [\n  { id: 'FLW-01', start: captures[0], async run(page) { assert.ok(await page.locator('main').isVisible()); } },\n  { id: 'FLW-02', start: captures[1], async run() { throw new Error('Should not run untouched flow'); } },");
    const file = path.join(dir, 'docs/design/prototype/check-prototype.mjs');
    fs.writeFileSync(file, script);
    const res = await new Promise((resolve) => {
      const child = spawn(process.execPath, [file, '--only= SCR-01-desktop-light.png '], { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'] });
      let stdout = '';
      let stderr = '';
      child.stdout.on('data', (c) => { stdout += c; });
      child.stderr.on('data', (c) => { stderr += c; });
      const timer = setTimeout(() => child.kill('SIGTERM'), 60000);
      child.on('close', (status) => { clearTimeout(timer); resolve({ status, stdout, stderr }); });
    });
    assert.equal(res.status, 0, res.stderr + res.stdout);
    assert.match(res.stdout, /PASS FLW-01/);
    assert.doesNotMatch(res.stdout, /FLW-02|SCR-02-desktop-light\.png/);
    assert.match(res.stdout, /PASS SCR-01-desktop-light\.png/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  }
});

test('dedupe-controls skips redundant dark-theme probe by default, --full-probe re-probes both, and --no-screenshots omits PNGs', { concurrency: true }, async () => {
  const dir = fs.mkdtempSync(path.join(root, '.prototype-flags-'));
  try {
    fs.mkdirSync(path.join(dir, 'docs/design/prototype'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'docs/FLOWS.md'), 'SCR-01 FLW-01');
    fs.writeFileSync(path.join(dir, 'DESIGN.md'), '---\nname: Fixture\n---\n\n# Fixture\n');
    // Dead ONLY in dark theme — dedupe-controls skips dark probe; --full-probe catches it!
    fs.writeFileSync(
      path.join(dir, 'docs/design/prototype/index.html'),
      `<!doctype html><html lang="en"><head><title>Fixture</title></head><body><main data-screen="SCR-01" data-state="populated" data-theme="light"><button id="b">Act</button></main><script>
        const q = new URLSearchParams(location.search);
        const theme = q.get('theme') || 'light';
        document.querySelector('main').dataset.theme = theme;
        if (theme === 'light') {
          document.getElementById('b').addEventListener('click', (e) => { e.currentTarget.textContent = 'Clicked'; });
        }
      </script></body></html>`,
    );
    let script = template
      .replace('const captures = [', "const captures = [\n  { link: index + '?screen=SCR-01&state=populated&theme=light', viewport: 'desktop' },\n  { link: index + '?screen=SCR-01&state=populated&theme=dark', viewport: 'desktop' },")
      .replace('const flows = [', "const flows = [\n  { id: 'FLW-01', start: captures[0], async run(page) { assert.ok(await page.locator('main').isVisible()); } },");
    const file = path.join(dir, 'docs/design/prototype/check-prototype.mjs');
    fs.writeFileSync(file, script);

    const exec = (extraArgs) => new Promise((resolve) => {
      const child = spawn(process.execPath, [file, ...extraArgs], { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'] });
      let stdout = '';
      let stderr = '';
      child.stdout.on('data', (c) => { stdout += c; });
      child.stderr.on('data', (c) => { stderr += c; });
      const timer = setTimeout(() => child.kill('SIGTERM'), 60000);
      child.on('close', (status) => { clearTimeout(timer); resolve({ status, stdout, stderr }); });
    });

    const noShot = await exec(['--no-screenshots']);
    assert.equal(noShot.status, 0, noShot.stderr + noShot.stdout);
    const screensDir = path.join(dir, 'docs/design/screens');
    const pngs = fs.existsSync(screensDir) ? fs.readdirSync(screensDir).filter((f) => f.endsWith('.png')) : [];
    assert.equal(pngs.length, 0, `expected no PNGs with --no-screenshots, found ${pngs.join(', ')}`);

    const full = await exec(['--full-probe']);
    assert.notEqual(full.status, 0, 'expected --full-probe to detect dead button in dark theme');
    assert.match(full.stderr, /No observable effect/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  }
});

test('supports --screenshots=core (explicit core/canonical and fallback per screen) and rejects invalid values', { concurrency: true }, async () => {
  const bad = await run({ args: ['--screenshots=bogus'] });
  assert.notEqual(bad.status, 0);
  assert.match(bad.stderr, /--screenshots/);

  async function runMulti(capturesSnippet) {
    const dir = fs.mkdtempSync(path.join(root, '.prototype-core-'));
    try {
      fs.mkdirSync(path.join(dir, 'docs/design/prototype'), { recursive: true });
      fs.writeFileSync(path.join(dir, 'docs/FLOWS.md'), 'SCR-01 SCR-02 FLW-01');
      fs.writeFileSync(path.join(dir, 'DESIGN.md'), '---\nname: Fixture\n---\n\n# Fixture\n');
      fs.writeFileSync(
        path.join(dir, 'docs/design/prototype/index.html'),
        `<!doctype html><html lang="en"><head><title>Fixture</title></head><body><main data-screen="SCR-01" data-state="populated" data-theme="light"><p>OK</p></main><script>
          const q = new URLSearchParams(location.search);
          const m = document.querySelector('main');
          m.dataset.screen = q.get('screen') || 'SCR-01';
          m.dataset.state = q.get('state') || 'populated';
          m.dataset.theme = q.get('theme') || 'light';
        </script></body></html>`,
      );
      let script = template
        .replace('const captures = [', `const captures = [\n${capturesSnippet}`)
        .replace('const flows = [', "const flows = [\n  { id: 'FLW-01', start: captures[0], async run(page) { assert.ok(await page.locator('main').isVisible()); } },");
      const file = path.join(dir, 'docs/design/prototype/check-prototype.mjs');
      fs.writeFileSync(file, script);
      const res = await new Promise((resolve) => {
        const child = spawn(process.execPath, [file, '--screenshots=core'], { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'] });
        let stdout = '';
        let stderr = '';
        child.stdout.on('data', (c) => { stdout += c; });
        child.stderr.on('data', (c) => { stderr += c; });
        const timer = setTimeout(() => child.kill('SIGTERM'), 60000);
        child.on('close', (status) => { clearTimeout(timer); resolve({ status, stdout, stderr }); });
      });
      const screensDir = path.join(dir, 'docs/design/screens');
      const pngs = fs.existsSync(screensDir) ? fs.readdirSync(screensDir).filter((f) => f.endsWith('.png')).sort() : [];
      return { res, pngs };
    } finally {
      fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
    }
  }

  const [explicit, fallback] = await Promise.all([
    runMulti([
      "  { link: index + '?screen=SCR-01&state=populated&theme=light', viewport: 'desktop', canonical: true },",
      "  { link: index + '?screen=SCR-01&state=populated&theme=dark', viewport: 'desktop' },",
      "  { link: index + '?screen=SCR-02&state=populated&theme=light', viewport: 'desktop', core: true },",
      "  { link: index + '?screen=SCR-02&state=empty&theme=light', viewport: 'desktop' },",
    ].join('\n')),
    runMulti([
      "  { link: index + '?screen=SCR-01&state=populated&theme=light', viewport: 'desktop' },",
      "  { link: index + '?screen=SCR-01&state=populated&theme=dark', viewport: 'desktop' },",
      "  { link: index + '?screen=SCR-02&state=populated&theme=light', viewport: 'desktop' },",
      "  { link: index + '?screen=SCR-02&state=empty&theme=light', viewport: 'desktop' },",
    ].join('\n')),
  ]);

  assert.equal(explicit.res.status, 0, explicit.res.stderr + explicit.res.stdout);
  assert.deepEqual(explicit.pngs, ['SCR-01-desktop-light.png', 'SCR-02-desktop-light.png']);
  assert.match(explicit.res.stdout, /PASS SCR-01-desktop-dark\.png/);
  assert.match(explicit.res.stdout, /PASS SCR-02-desktop-light--empty\.png/);

  assert.equal(fallback.res.status, 0, fallback.res.stderr + fallback.res.stdout);
  assert.deepEqual(fallback.pngs, ['SCR-01-desktop-light.png', 'SCR-02-desktop-light.png']);
});

test('--fast-probe probes in-place and falls back to resetView on nav, overlay, or DOM removal', { concurrency: true }, async () => {
  const inPlaceHtml = [
    '<button id="b1" onclick="this.textContent=\'One\'">First</button>',
    '<button id="b2" onclick="this.textContent=\'Two\'">Second</button>',
    '<button id="b3" onclick="this.textContent=\'Three\'">Third</button>',
  ].join('');
  const fallbackHtml = [
    '<button id="b-nav" onclick="location.hash=\'moved\'">Nav</button>',
    '<button id="b-modal" onclick="document.getElementById(\'dlg\').style.display=\'block\'">Modal</button>',
    '<button id="b-rm" onclick="document.getElementById(\'b-last\')?.remove();this.textContent=\'Gone\'">Remove</button>',
    '<button id="b-last" onclick="this.textContent=\'Done\'">Last</button>',
    '<div id="dlg" role="dialog" aria-modal="true" style="display:none">Dialog</div>',
  ].join('');
  const [inPlace, fallback] = await Promise.all([
    run({ html: inPlaceHtml, controls: false, args: ['--fast-probe', '--no-screenshots'] }),
    run({ html: fallbackHtml, controls: false, args: ['--fast-probe', '--no-screenshots'] }),
  ]);
  assert.equal(inPlace.status, 0, inPlace.stderr + inPlace.stdout);
  assert.equal(fallback.status, 0, fallback.stderr + fallback.stdout);
});

test('expanded AI cliché phrases fail scan and emoji-as-UI-icon check respects data-emoji-allowed and typographic symbols', { concurrency: true }, async () => {
  const desk = ['--link=docs/design/prototype/index.html?screen=SCR-01&state=populated&theme=light', '--viewport=desktop', '--no-screenshots'];
  const [rev, seam, elev, nextGen, emojiFail, emojiSelf, emojiParent, symbolsOk] = await Promise.all([
    run({ flows: false, controls: false, html: '<p>Revolutionize your habits</p>', args: desk }),
    run({ flows: false, controls: false, html: '<p>Seamlessly streamline ops</p>', args: desk }),
    run({ flows: false, controls: false, html: '<p>Elevate your experience today</p>', args: desk }),
    run({ flows: false, controls: false, html: '<p>The next-gen platform for teams</p>', args: desk }),
    run({ flows: false, controls: false, html: '<button>🚀 Launch</button>', args: desk }),
    run({ flows: false, controls: false, html: '<button data-emoji-allowed>🚀 Launch</button>', args: desk }),
    run({ flows: false, controls: false, html: '<div data-emoji-allowed><button>✨ AI</button></div>', args: desk }),
    run({ flows: false, controls: false, html: '<button>Next → ← × ✓ + − ▾ •</button>', args: desk }),
  ]);
  for (const res of [rev, seam, elev, nextGen]) {
    assert.notEqual(res.status, 0);
    assert.match(res.stderr, /Placeholder or cliché copy/);
  }
  assert.notEqual(emojiFail.status, 0);
  assert.match(emojiFail.stderr, /Emoji UI icon/);
  assert.equal(emojiSelf.status, 0, emojiSelf.stderr + emojiSelf.stdout);
  assert.equal(emojiParent.status, 0, emojiParent.stderr + emojiParent.stdout);
  assert.equal(symbolsOk.status, 0, symbolsOk.stderr + symbolsOk.stdout);
});
