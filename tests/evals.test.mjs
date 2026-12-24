import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function mkTmp(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function writeFile(base, rel, content) {
  const full = path.join(base, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
}

test('eval-triggers offline mode passes schema, overlap, and routing checks', () => {
  const res = spawnSync(process.execPath, [path.join(ROOT, 'evals/eval-triggers.mjs'), '--mode=offline'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  assert.equal(res.status, 0, res.stderr || res.stdout);
  assert.match(res.stdout, /PASS: offline trigger eval passed\./);
});

test('grade-compliance passes clean decisions table and compliant transcript', () => {
  const dir = mkTmp('eval-comp-pass-');
  writeFile(
    dir,
    '.agents/decisions.md',
    '| Date | Area | Decision | Rationale |\n|---|---|---|---|\n| 2026-12-25 | stack | Node ESM | Zero deps |\n'
  );
  const transcript = path.join(dir, 'transcript.jsonl');
  writeFile(
    dir,
    'transcript.jsonl',
    [
      JSON.stringify({ role: 'assistant', content: 'Shall we proceed?' }),
      JSON.stringify({ kind: 'command', exitCode: 0 }),
      JSON.stringify({ role: 'assistant', content: 'All tests pass and task is complete.' }),
    ].join('\n')
  );

  const res = spawnSync(
    process.execPath,
    [path.join(ROOT, 'evals/grade-compliance.mjs'), `--project=${dir}`, `--transcript=${transcript}`, '--track=full', '--json'],
    { encoding: 'utf8' }
  );
  assert.equal(res.status, 0, res.stderr || res.stdout);
  const out = JSON.parse(res.stdout);
  assert.equal(out.passed, true);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('grade-compliance fails on invalid decisions table, excess approval stops, and unverified claim', () => {
  const dir = mkTmp('eval-comp-fail-');
  writeFile(dir, '.agents/decisions.md', '| A | B |\n|---|---|\n| 1 | 2 |\n');
  const transcript = path.join(dir, 'transcript.jsonl');
  writeFile(
    dir,
    'transcript.jsonl',
    [
      JSON.stringify({ kind: 'approval_stop' }),
      JSON.stringify({ role: 'assistant', content: 'What stack? What auth? What DB?' }),
      JSON.stringify({ role: 'assistant', content: 'All tests pass and task is complete.' }),
    ].join('\n')
  );

  const res = spawnSync(
    process.execPath,
    [path.join(ROOT, 'evals/grade-compliance.mjs'), `--project=${dir}`, `--transcript=${transcript}`, '--track=quick', '--json'],
    { encoding: 'utf8' }
  );
  assert.equal(res.status, 1);
  const out = JSON.parse(res.stdout);
  assert.equal(out.passed, false);
  const failedIds = out.checks.filter((c) => c.status === 'fail').map((c) => c.id);
  assert.ok(failedIds.includes('decisions-schema'));
  assert.ok(failedIds.includes('approval-stops'));
  assert.ok(failedIds.includes('question-quota'));
  assert.ok(failedIds.includes('verification-before-completion'));
  fs.rmSync(dir, { recursive: true, force: true });
});

test('grade-project scores web-mvp pass and fail fixtures accurately', () => {
  const good = mkTmp('eval-proj-good-');
  writeFile(good, 'docs/PRD.md', '# PRD\n');
  writeFile(good, 'docs/SPEC.md', '# SPEC\n');
  writeFile(good, 'docs/ARCHITECTURE.md', '# ARCH\n');
  writeFile(good, 'DESIGN.md', '# DESIGN\n');
  writeFile(good, '.github/workflows/ci.yml', 'name: CI\n');
  writeFile(good, 'package.json', JSON.stringify({ devDependencies: { '@playwright/test': '1.50.0' } }));

  const passRes = spawnSync(
    process.execPath,
    [path.join(ROOT, 'evals/grade-project.mjs'), '--scenario=web-mvp', `--project=${good}`, '--json'],
    { encoding: 'utf8' }
  );
  assert.equal(passRes.status, 0, passRes.stderr || passRes.stdout);
  assert.equal(JSON.parse(passRes.stdout).passed, true);

  const bad = mkTmp('eval-proj-bad-');
  writeFile(bad, 'README.md', '# Empty\n');
  const failRes = spawnSync(
    process.execPath,
    [path.join(ROOT, 'evals/grade-project.mjs'), '--scenario=web-mvp', `--project=${bad}`, '--json'],
    { encoding: 'utf8' }
  );
  assert.equal(failRes.status, 1);
  assert.equal(JSON.parse(failRes.stdout).passed, false);

  fs.rmSync(good, { recursive: true, force: true });
  fs.rmSync(bad, { recursive: true, force: true });
});
