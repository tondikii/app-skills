import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const template = fs.readFileSync(path.join(root, 'skills/app-design/references/check-prototype.mjs'), 'utf8');

function run({ flows = true, source = 'SCR-01 FLW-01', html = '', controls = true, effect = "assert.ok(await page.locator('main').isVisible());", args = [] } = {}) {
  const dir = fs.mkdtempSync(path.join(root, '.prototype-test-'));
  try {
    fs.mkdirSync(path.join(dir, 'docs/design/prototype'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'docs/FLOWS.md'), source);
    fs.writeFileSync(path.join(dir, 'DESIGN.md'), '---\nname: Fixture\n---\n\n# Fixture\n');
    fs.writeFileSync(path.join(dir, 'docs/design/prototype/index.html'), `<!doctype html><html lang="en"><head><title>Fixture</title></head><body><main data-screen="SCR-01" data-state="populated" data-theme="light">${html}</main></body></html>`);
    let script = template.replace('const captures = [', "const captures = [\n  { link: index + '?screen=SCR-01&state=populated&theme=light', viewport: 'desktop' },");
    if (flows) script = script.replace('const flows = [', "const flows = [\n  { id: 'FLW-01', start: captures[0], async run(page) { assert.ok(await page.locator('main').isVisible()); } },");
    if (controls) script = script.replace('const controls = [', `const controls = [\n  { start: captures[0], selector: '#action', async effect(page) { ${effect} } },`);
    const file = path.join(dir, 'docs/design/prototype/check-prototype.mjs');
    fs.writeFileSync(file, script);
    return spawnSync(process.execPath, [file, ...args], { cwd: dir, encoding: 'utf8', timeout: 30000 });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test('rejects empty flows and missing screen or flow coverage', () => {
  for (const [options, message] of [
    [{ flows: false }, /Fill in flow cases/],
    [{ source: 'SCR-01 SCR-02 FLW-01', args: ['--only=SCR-01-desktop-light.png'] }, /Missing screen capture: SCR-02/],
    [{ source: 'SCR-01 FLW-01 FLW-02' }, /Missing flow case: FLW-02/],
  ]) {
    const result = run(options);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, message);
  }
});

test('rejects untested and inert active controls', () => {
  for (const html of ['<button id="action">Click</button>', '<a id="action" href="#">Link</a>']) {
    const missing = run({ html, controls: false });
    assert.notEqual(missing.status, 0);
    assert.match(missing.stderr, /Untested active control/);
    const inert = run({ html });
    assert.notEqual(inert.status, 0);
    assert.match(inert.stderr, /No observable effect/);
  }
});

test('accepts working controls and ignores disabled controls', () => {
  const html = '<button id="action" onclick="this.textContent=\'Done\'">Click</button><button disabled>Disabled</button>';
  for (const args of [[], ['--only=SCR-01-desktop-light.png']]) {
    const result = run({ html, args, effect: "assert.equal(await page.locator('#action').innerText(), 'Done');" });
    assert.equal(result.status, 0, result.stderr + result.stdout);
  }
});

test('additional deep link can be checked independently', () => {
  const result = run({ flows: false, controls: false, html: '<button disabled>Disabled</button>', args: ['--link=docs/design/prototype/index.html?screen=SCR-01&state=populated&theme=light', '--viewport=desktop'] });
  assert.equal(result.status, 0, result.stderr + result.stdout);
});
