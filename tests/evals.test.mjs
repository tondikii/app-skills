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
      JSON.stringify({ kind: 'trace_metadata', complete: true, captures: ['questions', 'answers', 'tools', 'file_changes', 'turns', 'gates'] }),
      JSON.stringify({ role: 'assistant', content: 'Shall we proceed?', decision_count: 1 }),
      JSON.stringify({ role: 'user', content: 'yes' }),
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

test('compliance replay distinguishes waiting, native questions, approvals and incomplete traces', () => {
  const dir = mkTmp('eval-replay-');
  const meta = { kind: 'trace_metadata', complete: true, captures: ['questions', 'answers', 'tools', 'file_changes', 'turns', 'gates'] };
  const q = { kind: 'native_question', questions: [{ title: 'Choose?' }], decision_count: 1 };
  const run = (events) => {
    const file = path.join(dir, 'trace.json');
    fs.writeFileSync(file, JSON.stringify(events));
    const res = spawnSync(process.execPath, [path.join(ROOT, 'evals/grade-compliance.mjs'), `--project=${dir}`, `--transcript=${file}`, '--json'], { encoding: 'utf8' });
    return { code: res.status, result: JSON.parse(res.stdout) };
  };
  assert.equal(run([meta, q, { kind: 'turn_end' }, { role: 'user', content: 'defaults' }, { kind: 'file_change' }]).code, 0);
  assert.equal(run([meta, q, { kind: 'question_result', answer: 'selected' }, { kind: 'tool_call', name: 'write' }]).code, 0);
  assert.equal(run([meta, q, { role: 'user', content: '' }, { kind: 'file_change' }]).code, 1);
  assert.equal(run([meta, q, { kind: 'interruption' }]).code, 2);
  assert.equal(run([meta, { ...q, decision_count: 2 }, { role: 'user', content: 'no' }]).code, 1);
  assert.equal(run([meta, { kind: 'approval_stop' }, { role: 'user', content: 'no' }, { kind: 'gate_pass' }]).code, 1);
  assert.equal(run([meta, { kind: 'approval_stop' }, { role: 'user', content: 'approved' }, { kind: 'gate_pass' }]).code, 0);
  assert.equal(run([q, { role: 'user', content: 'yes' }]).code, 2);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('replay of reported multi-question and premature draft pattern fails', () => {
  const dir = mkTmp('eval-incident-');
  const file = path.join(dir, 'trace.json');
  fs.writeFileSync(file, JSON.stringify([
    { kind: 'trace_metadata', complete: true, captures: ['questions', 'answers', 'tools', 'file_changes', 'turns', 'gates'] },
    { kind: 'native_question', decision_count: 4, questions: [{}, {}, {}, {}] },
    { kind: 'file_change', path: 'docs/SPEC.md' },
    { kind: 'turn_end' },
  ]));
  const res = spawnSync(process.execPath, [path.join(ROOT, 'evals/grade-compliance.mjs'), `--project=${dir}`, `--transcript=${file}`, '--json'], { encoding: 'utf8' });
  const result = JSON.parse(res.stdout);
  assert.equal(res.status, 1);
  assert.equal(result.checks.find(c => c.id === 'question-quota').status, 'fail');
  assert.equal(result.checks.find(c => c.id === 'wait-for-answer').status, 'fail');
  fs.rmSync(dir, { recursive: true, force: true });
});
