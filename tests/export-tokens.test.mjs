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
  assert.match(text, /color-scheme: light;/);
  assert.match(text, /\[data-theme="dark"\] \{\n {2}--color-primary: #aabbcc;/);
  assert.match(text, /color-scheme: dark;/);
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

test('exports motion, elevation, z-index, and breakpoints extensions', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tok-ext-'));
  const input = path.join(dir, 'DESIGN.md');
  const cssOut = path.join(dir, 'tokens.css');
  const twOut = path.join(dir, 'tailwind.theme.js');
  const extended = `---
name: Extended
colors:
  primary: "#112233"
motion:
  duration-fast: 150ms
  easing-standard: cubic-bezier(0.2, 0, 0, 1)
elevation:
  md: 0 4px 12px rgba(0, 0, 0, 0.1)
z-index:
  modal: 400
breakpoints:
  md: 768px
---
`;
  fs.writeFileSync(input, extended);
  const rCss = spawnSync(process.execPath, [script, input, cssOut], { encoding: 'utf8' });
  assert.equal(rCss.status, 0, rCss.stderr);
  const css = fs.readFileSync(cssOut, 'utf8');
  assert.match(css, /--motion-duration-fast: 150ms;/);
  assert.match(css, /--motion-easing-standard: cubic-bezier\(0\.2, 0, 0, 1\);/);
  assert.match(css, /--elevation-md: 0 4px 12px rgba\(0, 0, 0, 0\.1\);/);
  assert.match(css, /--z-modal: 400;/);
  assert.match(css, /--bp-md: 768px;/);

  const rTw = spawnSync(process.execPath, [script, input, twOut, '--tailwind'], { encoding: 'utf8' });
  assert.equal(rTw.status, 0, rTw.stderr);
  const tw = fs.readFileSync(twOut, 'utf8');
  assert.match(tw, /transitionDuration:/);
  assert.match(tw, /'fast': 'var\(--motion-duration-fast\)'/);
  assert.match(tw, /transitionTimingFunction:/);
  assert.match(tw, /'standard': 'var\(--motion-easing-standard\)'/);
  assert.match(tw, /boxShadow:/);
  assert.match(tw, /'md': 'var\(--elevation-md\)'/);
  assert.match(tw, /zIndex:/);
  assert.match(tw, /'modal': 'var\(--z-modal\)'/);
  assert.match(tw, /screens:/);
  assert.match(tw, /'md': 'var\(--bp-md\)'/);
});

test('exports resolved JSON tokens with --json and rejects combined flags', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tok-json-'));
  const input = path.join(dir, 'DESIGN.md');
  const jsonOut = path.join(dir, 'tokens.json');
  const extended = `---
name: Demo JSON
colors:
  primary: "#112233"
  on-primary: "#ffffff"
colors-dark:
  primary: "#aabbcc"
typography:
  body-md: { fontFamily: "Public Sans", fontSize: 1rem, lineHeight: 1.5 }
rounded: { sm: 4px, md: 8px }
spacing: { sm: 8px }
motion:
  duration-fast: 150ms
  easing-standard: cubic-bezier(0.2, 0, 0, 1)
elevation:
  md: 0 4px 12px rgba(0, 0, 0, 0.1)
z-index:
  modal: 400
breakpoints:
  md: 768px
components:
  button: { background: "{colors.primary}", rounded: "{rounded.md}" }
---
`;
  fs.writeFileSync(input, extended);
  const r = spawnSync(process.execPath, [script, input, jsonOut, '--json'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const parsed = JSON.parse(fs.readFileSync(jsonOut, 'utf8'));
  assert.equal(parsed.name, 'Demo JSON');
  assert.equal(parsed.light.primary, '#112233');
  assert.equal(parsed.dark.primary, '#aabbcc');
  assert.equal(parsed.typography['body-md'].fontFamily, 'Public Sans');
  assert.equal(parsed.rounded.md, '8px');
  assert.equal(parsed.spacing.sm, '8px');
  assert.equal(parsed.motion['duration-fast'], '150ms');
  assert.equal(parsed.elevation.md, '0 4px 12px rgba(0, 0, 0, 0.1)');
  assert.equal(parsed.zIndex.modal, '400');
  assert.equal(parsed.breakpoints.md, '768px');
  assert.equal(parsed.components.button.background, '#112233');
  assert.equal(parsed.components.button.rounded, '8px');

  const both = spawnSync(process.execPath, [script, input, jsonOut, '--tailwind', '--json'], { encoding: 'utf8' });
  assert.equal(both.status, 2);
});
