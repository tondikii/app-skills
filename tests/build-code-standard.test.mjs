import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const builder = path.resolve(here, '..', 'skills', 'app-architect', 'scripts', 'build-code-standard.mjs');
const appctl = path.resolve(here, '..', 'skills', 'app-workflow', 'scripts', 'appctl.mjs');

function mkDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'build-std-'));
}

function writeArchitecture(dir) {
  fs.mkdirSync(path.join(dir, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'docs', 'ARCHITECTURE.md'), '# Architecture\n## 2. Tech Stack\n## 6. Folder Structure\n## 7. Import Boundaries\n## 11. Testing & Wave 0 Quality Gates\n');
}

test('build-code-standard generates docs/CODE_STANDARD.md with active layers, N/A omitted layers, and valid links', (t) => {
  const dir = mkDir();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.mkdirSync(path.join(dir, 'docs'), { recursive: true });
  fs.writeFileSync(
    path.join(dir, 'docs', 'ARCHITECTURE.md'),
    '# Architecture\n## 2. Tech Stack\n## 6. Folder Structure\n## 7. Import Boundaries\n## 11. Testing & Wave 0 Quality Gates\n',
  );

  const res = spawnSync(process.execPath, [
    builder,
    `--root=${dir}`,
    '--layers=frontend,backend,database,testing,enforcement',
    '--project=Pantry',
    '--stack=Next.js + Postgres',
  ], { encoding: 'utf8' });
  assert.equal(res.status, 0, res.stderr || res.stdout);

  const outPath = path.join(dir, 'docs', 'CODE_STANDARD.md');
  assert.ok(fs.existsSync(outPath));
  const content = fs.readFileSync(outPath, 'utf8');
  assert.match(content, /\*\*Applies to:\*\* `Pantry`/);
  assert.match(content, /\*\*Stack:\*\* `Next\.js \+ Postgres`/);
  assert.doesNotMatch(content, /<YYYY-MM-DD>|<app>|<profile>/);
  assert.match(content, /N\/A - not in active layers/i);
  assert.match(content, /### Mobile[\s\S]*?N\/A - not in active layers/i);
  assert.match(content, /### Extra Runtimes[\s\S]*?N\/A - not in active layers/i);
  assert.match(content, /### Web Frontend/);
  assert.match(content, /### Backend/);
  assert.match(content, /### Database/);
  assert.match(content, /### Testing/);
  assert.doesNotMatch(content, /code-standard-[a-z-]+\.md/);
  assert.doesNotMatch(content, /\.\.\/\.\.\/app-execute/);

  // appctl check links must pass with zero broken links
  const links = spawnSync(process.execPath, [appctl, `--root=${dir}`, 'check', 'links'], { encoding: 'utf8' });
  assert.equal(links.status, 0, links.stderr || links.stdout);

  // --check passes on matching generated doc
  const checkOk = spawnSync(process.execPath, [
    builder,
    `--root=${dir}`,
    '--layers=frontend,backend,database,testing,enforcement',
    '--check',
  ], { encoding: 'utf8' });
  assert.equal(checkOk.status, 0, checkOk.stderr || checkOk.stdout);
});

test('build-code-standard refuses overwrite without --force and --dry-run writes nothing', (t) => {
  const dir = mkDir();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  writeArchitecture(dir);

  const dry = spawnSync(process.execPath, [
    builder,
    `--root=${dir}`,
    '--layers=backend,testing',
    '--project=Api',
    '--stack=Node',
    '--dry-run',
  ], { encoding: 'utf8' });
  assert.equal(dry.status, 0, dry.stderr);
  assert.equal(fs.existsSync(path.join(dir, 'docs', 'CODE_STANDARD.md')), false);

  fs.mkdirSync(path.join(dir, 'docs'), { recursive: true });
  const outPath = path.join(dir, 'docs', 'CODE_STANDARD.md');
  fs.writeFileSync(outPath, '# Custom Existing Standard\n');

  const refused = spawnSync(process.execPath, [
    builder,
    `--root=${dir}`,
    '--layers=backend,testing',
    '--project=Api',
    '--stack=Node',
  ], { encoding: 'utf8' });
  assert.notEqual(refused.status, 0);
  assert.equal(fs.readFileSync(outPath, 'utf8'), '# Custom Existing Standard\n');

  const forced = spawnSync(process.execPath, [
    builder,
    `--root=${dir}`,
    '--layers=backend,testing',
    '--project=Api',
    '--stack=Node',
    '--force',
  ], { encoding: 'utf8' });
  assert.equal(forced.status, 0, forced.stderr);
  assert.match(fs.readFileSync(outPath, 'utf8'), /\*\*Applies to:\*\* `Api`/);
});

test('build-code-standard --check fails when output is missing or lacks active layer', (t) => {
  const dir = mkDir();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  writeArchitecture(dir);

  const missing = spawnSync(process.execPath, [
    builder,
    `--root=${dir}`,
    '--layers=frontend,testing',
    '--check',
  ], { encoding: 'utf8' });
  assert.notEqual(missing.status, 0);

  fs.mkdirSync(path.join(dir, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'docs', 'CODE_STANDARD.md'), '# Incomplete\n## 6. Active Layer Standards\n');
  const stale = spawnSync(process.execPath, [
    builder,
    `--root=${dir}`,
    '--layers=frontend,testing',
    '--check',
  ], { encoding: 'utf8' });
  assert.notEqual(stale.status, 0);
});

test('architecture is required before generating, previewing or checking a standard', (t) => {
  const dir = mkDir();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const mode of [[], ['--dry-run'], ['--check']]) {
    const result = spawnSync(process.execPath, [builder, `--root=${dir}`, '--layers=backend,testing', ...mode], { encoding: 'utf8' });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /missing docs\/ARCHITECTURE\.md/);
    assert.equal(fs.existsSync(path.join(dir, 'docs', 'CODE_STANDARD.md')), false);
  }
});

test('architect procedure drafts architecture and flows before adapting the standard and transitioning', () => {
  const skill = fs.readFileSync(path.resolve(here, '..', 'skills', 'app-architect', 'SKILL.md'), 'utf8');
  const draft = skill.indexOf('3. **Draft architecture and flows:**');
  const standard = skill.indexOf('4. **Code standard:**');
  const transition = skill.indexOf('5. **Verify & transition:**');
  assert.ok(draft >= 0 && draft < standard && standard < transition);
  assert.match(skill, /adapt rules, examples, exceptions and enforcement to the architecture/i);
  assert.match(skill, /Reconcile the standard whenever architecture changes during review/);
});
