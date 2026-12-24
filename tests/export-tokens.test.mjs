import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const script = path.resolve(here, '..', 'skills', 'app-design', 'scripts', 'export-tokens.mjs');

const DESIGN = `---
name: Demo
colors:
  primary: "#112233"   # comment
  on-primary: "#ffffff"
colors-dark:
  primary: "#aabbcc"
typography:
  body-md: { fontFamily: "Public Sans", fontSize: 1rem, lineHeight: 1.5 }
rounded: { sm: 4px, md: 8px }
spacing: { sm: 8px }
components:
  button: { background: "{colors.primary}" }
---

## Overview
`;

function run(extra = []) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tok-'));
  const input = path.join(dir, 'DESIGN.md');
  const out = path.join(dir, 'out', 'tokens.css');
  fs.writeFileSync(input, DESIGN);
  const r = spawnSync(process.execPath, [script, input, out, ...extra], { encoding: 'utf8' });
  return { r, text: fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '' };
}

test('exports css variables with light and dark blocks', () => {
  const { r, text } = run();
  assert.equal(r.status, 0, r.stderr);
  assert.match(text, /--color-primary: #112233;/);
  assert.match(text, /--radius-md: 8px;/);
  assert.match(text, /--space-sm: 8px;/);
  assert.match(text, /--type-body-md-font-family: Public Sans;/);
  assert.match(text, /\[data-theme="dark"\] \{\n {2}--color-primary: #aabbcc;/);
});

test('exports tailwind snippet', () => {
  const { r, text } = run(['--tailwind']);
  assert.equal(r.status, 0, r.stderr);
  assert.match(text, /'primary': 'var\(--color-primary\)'/);
  assert.match(text, /borderRadius:/);
  assert.match(text, /'md': 'var\(--radius-md\)'/);
  assert.match(text, /spacing:/);
  assert.match(text, /'sm': 'var\(--space-sm\)'/);
  assert.match(text, /fontSize:/);
});

test('fails cleanly on circular token reference and missing file', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tok-err-'));
  const missing = spawnSync(process.execPath, [script, path.join(dir, 'missing.md'), path.join(dir, 'out.css')], { encoding: 'utf8' });
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /input file not found/);

  const circ = path.join(dir, 'DESIGN.md');
  fs.writeFileSync(circ, '---\ncolors:\n  a: "{colors.b}"\n  b: "{colors.a}"\n---\n');
  const cr = spawnSync(process.execPath, [script, circ, path.join(dir, 'out.css')], { encoding: 'utf8' });
  assert.equal(cr.status, 1);
  assert.match(cr.stderr, /circular token reference/);
});
