import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const scaffolder = path.resolve(here, '..', 'skills', 'app-design', 'scripts', 'scaffold-prototype.mjs');

const SAMPLE_DESIGN = `---
name: Pantry
tokens:
  color:
    primary: "#2563eb"
    surface: "#ffffff"
    text: "#111827"
---

# Design System
`;

function makeFixture(flowsText) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'proto-scaffold-'));
  fs.mkdirSync(path.join(dir, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'DESIGN.md'), SAMPLE_DESIGN);
  fs.writeFileSync(path.join(dir, 'docs', 'FLOWS.md'), flowsText);
  return dir;
}

test('scaffold-prototype builds modular topology with tokens.css, classic script defer, reduced-motion, and populated check-prototype.mjs', (t) => {
  const dir = makeFixture('# Flows\n- SCR-01 Dashboard\n- SCR-02 Detail\n- SCR-03 Settings\n- FLW-01 Create\n- FLW-02 Edit\n');
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

  const res = spawnSync(process.execPath, [scaffolder, `--root=${dir}`, '--topology=auto'], { encoding: 'utf8' });
  assert.equal(res.status, 0, res.stderr || res.stdout);

  const proto = path.join(dir, 'docs', 'design', 'prototype');
  for (const rel of [
    'index.html', 'tokens.css', 'styles.css', 'data.js', 'components.js', 'app.js', 'check-prototype.mjs',
    'screens/SCR-01.js', 'screens/SCR-02.js', 'screens/SCR-03.js',
  ]) {
    assert.ok(fs.existsSync(path.join(proto, rel)), `missing ${rel}`);
  }
  const html = fs.readFileSync(path.join(proto, 'index.html'), 'utf8');
  assert.doesNotMatch(html, /type="module"/);
  assert.match(html, /defer/);
  assert.match(html, /data-preview-chrome/);

  const css = fs.readFileSync(path.join(proto, 'styles.css'), 'utf8');
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /\[data-preview-chrome\]/);

  const checkScript = fs.readFileSync(path.join(proto, 'check-prototype.mjs'), 'utf8');
  for (const id of ['SCR-01', 'SCR-02', 'SCR-03', 'FLW-01', 'FLW-02']) {
    assert.ok(checkScript.includes(id), `check-prototype.mjs missing ${id}`);
  }

  // Refuses overwrite without --force
  const refused = spawnSync(process.execPath, [scaffolder, `--root=${dir}`, '--topology=modular'], { encoding: 'utf8' });
  assert.notEqual(refused.status, 0);
});

test('scaffold-prototype supports compact and multi-surface topologies', (t) => {
  const compactDir = makeFixture('# Flows\n- SCR-01 Home\n- FLW-01 View\n');
  const multiDir = makeFixture('# Flows\n- SCR-01 Home\n- SCR-02 Detail\n- FLW-01 Browse\n');
  t.after(() => {
    fs.rmSync(compactDir, { recursive: true, force: true });
    fs.rmSync(multiDir, { recursive: true, force: true });
  });

  const c = spawnSync(process.execPath, [scaffolder, `--root=${compactDir}`, '--topology=auto'], { encoding: 'utf8' });
  assert.equal(c.status, 0, c.stderr || c.stdout);
  assert.ok(fs.existsSync(path.join(compactDir, 'docs/design/prototype/index.html')));
  assert.ok(fs.existsSync(path.join(compactDir, 'docs/design/prototype/tokens.css')));
  assert.equal(fs.existsSync(path.join(compactDir, 'docs/design/prototype/app.js')), false);

  const m = spawnSync(process.execPath, [scaffolder, `--root=${multiDir}`, '--topology=multi-surface', '--surfaces=web,mobile'], { encoding: 'utf8' });
  assert.equal(m.status, 0, m.stderr || m.stdout);
  for (const rel of [
    'index.html', 'web.html', 'mobile.html', 'tokens.css', 'data.js',
    'styles/web.css', 'styles/mobile.css', 'components/web.js', 'components/mobile.js',
    'screens/web/SCR-01.js', 'screens/mobile/SCR-01.js',
  ]) {
    assert.ok(fs.existsSync(path.join(multiDir, 'docs/design/prototype', rel)), `missing ${rel}`);
  }
  const hub = fs.readFileSync(path.join(multiDir, 'docs/design/prototype/index.html'), 'utf8');
  assert.match(hub, /web\.html/);
  assert.match(hub, /mobile\.html/);
});

test('scaffold-prototype parses FLOWS Priority column into core: true with first-3 fallback', (t) => {
  const withPriority = makeFixture([
    '# Flows',
    '| ID | Name | Surface | Priority |',
    '| --- | --- | --- | --- |',
    '| SCR-01 | Home | Web | Core |',
    '| SCR-02 | Billing | Web | Secondary |',
    '| SCR-03 | Workspace | Web | Core |',
    '| SCR-04 | Archive | Web | Secondary |',
    '- FLW-01 Browse',
  ].join('\n'));
  const withoutPriority = makeFixture([
    '# Flows',
    '- SCR-01 Home',
    '- SCR-02 Detail',
    '- SCR-03 Settings',
    '- SCR-04 Help',
    '- FLW-01 Browse',
  ].join('\n'));
  t.after(() => {
    fs.rmSync(withPriority, { recursive: true, force: true });
    fs.rmSync(withoutPriority, { recursive: true, force: true });
  });

  const r1 = spawnSync(process.execPath, [scaffolder, `--root=${withPriority}`, '--topology=modular'], { encoding: 'utf8' });
  assert.equal(r1.status, 0, r1.stderr || r1.stdout);
  const c1 = fs.readFileSync(path.join(withPriority, 'docs/design/prototype/check-prototype.mjs'), 'utf8');
  assert.match(c1, /SCR-01[^\n]*core:\s*true/);
  assert.doesNotMatch(c1, /SCR-02[^\n]*core:\s*true/);
  assert.match(c1, /SCR-03[^\n]*core:\s*true/);
  assert.doesNotMatch(c1, /SCR-04[^\n]*core:\s*true/);

  const r2 = spawnSync(process.execPath, [scaffolder, `--root=${withoutPriority}`, '--topology=modular'], { encoding: 'utf8' });
  assert.equal(r2.status, 0, r2.stderr || r2.stdout);
  const c2 = fs.readFileSync(path.join(withoutPriority, 'docs/design/prototype/check-prototype.mjs'), 'utf8');
  assert.match(c2, /SCR-01[^\n]*core:\s*true/);
  assert.match(c2, /SCR-02[^\n]*core:\s*true/);
  assert.match(c2, /SCR-03[^\n]*core:\s*true/);
  assert.doesNotMatch(c2, /SCR-04[^\n]*core:\s*true/);
});

test('scaffold-prototype emits motion CSS and accessible window.PROTO.ui kit without raw select or emojis', (t) => {
  const modDir = makeFixture('# Flows\n- SCR-01 Home\n- SCR-02 List\n- SCR-03 Detail\n- FLW-01 Browse\n');
  const multiDir = makeFixture('# Flows\n- SCR-01 Home\n- SCR-02 Detail\n- FLW-01 Browse\n');
  const compactDir = makeFixture('# Flows\n- SCR-01 Home\n- FLW-01 View\n');
  t.after(() => {
    fs.rmSync(modDir, { recursive: true, force: true });
    fs.rmSync(multiDir, { recursive: true, force: true });
    fs.rmSync(compactDir, { recursive: true, force: true });
  });

  assert.equal(spawnSync(process.execPath, [scaffolder, `--root=${modDir}`, '--topology=modular'], { encoding: 'utf8' }).status, 0);
  const css = fs.readFileSync(path.join(modDir, 'docs/design/prototype/styles.css'), 'utf8');
  for (const token of [
    '--motion-fast', '--motion-base', '--motion-slow', '--ease-spring',
    '.proto-enter', '.proto-stagger', '.proto-press', '.proto-shimmer',
    '.proto-modal', '.proto-drawer', '.proto-sheet', '.proto-toast',
    'overscroll-behavior: contain', '@media (hover: hover) and (pointer: fine)',
    '@media (prefers-reduced-motion: reduce)',
  ]) {
    assert.ok(css.includes(token), `styles.css missing ${token}`);
  }

  const comp = fs.readFileSync(path.join(modDir, 'docs/design/prototype/components.js'), 'utf8');
  for (const api of ['window.PROTO.ui', 'renderState', 'openOverlay', 'createSelect', 'createTabs', 'showToast']) {
    assert.ok(comp.includes(api), `components.js missing ${api}`);
  }
  assert.doesNotMatch(comp, /<select\b/i);
  assert.doesNotMatch(comp, /\p{Extended_Pictographic}/u);

  assert.equal(spawnSync(process.execPath, [scaffolder, `--root=${multiDir}`, '--topology=multi-surface', '--surfaces=web'], { encoding: 'utf8' }).status, 0);
  const webComp = fs.readFileSync(path.join(multiDir, 'docs/design/prototype/components/web.js'), 'utf8');
  assert.ok(webComp.includes('window.PROTO.ui'));

  assert.equal(spawnSync(process.execPath, [scaffolder, `--root=${compactDir}`, '--topology=compact'], { encoding: 'utf8' }).status, 0);
  assert.equal(fs.existsSync(path.join(compactDir, 'docs/design/prototype/app.js')), false);
  const compactHtml = fs.readFileSync(path.join(compactDir, 'docs/design/prototype/index.html'), 'utf8');
  assert.ok(compactHtml.includes('--motion-fast'));
  assert.ok(compactHtml.includes('window.PROTO.ui'));
});
