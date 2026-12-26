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
