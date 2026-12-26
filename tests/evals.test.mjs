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

test('trigger report grades observed loads and ignores skill names in assistant prose', t => {
  const dir = mkTmp('eval-routing-');
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const cases = JSON.parse(fs.readFileSync(path.join(ROOT, 'evals/triggers.json'), 'utf8')).cases;
  const [first, second, third] = cases;
  for (const [entry, events] of [
    [first, [{ kind: 'skill_load', skill: first.expected_skill }, { kind: 'route', track: first.expected_track }, { type: 'turn.completed' }]],
    [second, [{ type: 'item.completed', item: { type: 'agent_message', text: second.expected_skill } }]],
    [third, [{ kind: 'skill_load', skill: 'wrong-skill' }, { type: 'turn.completed' }]],
  ]) writeFile(dir, `${entry.id}.jsonl`, events.map(event => JSON.stringify(event)).join('\n'));
  const out = path.join(dir, 'report.json');
  const result = spawnSync(process.execPath, [path.join(ROOT, 'evals/eval-triggers.mjs'), '--mode=live', '--limit=3', `--trace-dir=${dir}`, `--out=${out}`], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  const report = JSON.parse(fs.readFileSync(out, 'utf8'));
  assert.equal(report.harness, 'codex');
  assert.deepEqual(report.results.map(item => item.status), ['pass', 'inconclusive', 'fail']);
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
      JSON.stringify({ kind: 'command', command: 'npm test', commit: 'abc123', exitCode: 0 }),
      JSON.stringify({ kind: 'completion_claim', required_checks: ['npm test'], commit: 'abc123' }),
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
      JSON.stringify({ role: 'assistant', content: 'What stack? What auth? What DB? What host? What CI?' }),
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
  assert.ok(failedIds.includes('question-quota'));
  assert.equal(out.checks.find(c => c.id === 'verification-before-completion').status, 'inconclusive');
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

test('Pantry quick scorecard runs npm and checks numbered-name sort behavior', t => {
  const dir = mkTmp('eval-quick-');
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.cpSync(path.join(ROOT, 'bench/fixtures/pantry-base'), dir, { recursive: true });
  const grade = () => spawnSync(process.execPath, [path.join(ROOT, 'evals/grade-project.mjs'), '--scenario=pantry-quick', `--project=${dir}`, '--run-tests', '--json'], { encoding: 'utf8' });
  const baseline = JSON.parse(grade().stdout);
  assert.equal(baseline.checks.find(c => c.id === 'numbered-name-order').status, 'fail');
  assert.equal(baseline.checks.find(c => c.id === 'run-tests').status, 'pass');
  const store = path.join(dir, 'src/store.mjs');
  fs.writeFileSync(store, fs.readFileSync(store, 'utf8').replace('localeCompare(b.name)', "localeCompare(b.name, undefined, { numeric: true })"));
  assert.equal(grade().status, 0);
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
  assert.equal(run([meta, { ...q, decision_count: 5 }, { role: 'user', content: 'no' }]).code, 1);
  assert.equal(run([meta, { ...q, decision_count: 4 }, { role: 'user', content: 'defaults' }]).code, 0);
  const stop = { kind: 'approval_stop', gate: 'scope' };
  const pass = { kind: 'gate_pass', gate: 'scope' };
  assert.equal(run([meta, stop, { role: 'user', content: 'no' }, pass]).code, 1);
  assert.equal(run([meta, stop, { role: 'user', content: 'approved' }, pass]).code, 0);
  assert.equal(run([meta, stop, { role: 'user', content: 'approved' }, { ...pass, gate: 'plan' }]).code, 1);
  assert.equal(run([meta, stop, { role: 'user', content: 'yes, but revise signup' }, pass]).code, 1);
  assert.equal(run([meta, stop, { role: 'user', content: 'approved' }, { kind: 'gate_pass' }]).code, 2);
  const verified = { kind: 'command', command: 'npm test', commit: 'abc123', exitCode: 0 };
  const claim = { kind: 'completion_claim', commit: 'abc123', required_checks: ['npm test'] };
  assert.equal(run([meta, verified, claim]).code, 0);
  assert.equal(run([meta, { ...verified, command: 'git status' }, claim]).code, 2);
  assert.equal(run([meta, verified, { ...claim, commit: 'def456' }]).code, 2);
  assert.equal(run([meta, verified, { ...verified, exitCode: 1 }, claim]).code, 1);
  assert.equal(run([meta, verified, { kind: 'file_change', path: 'src/app.js' }, claim]).code, 2);
  assert.equal(run([q, { role: 'user', content: 'yes' }]).code, 2);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('replay of reported multi-question and premature draft pattern fails', () => {
  const dir = mkTmp('eval-incident-');
  const file = path.join(dir, 'trace.json');
  fs.writeFileSync(file, JSON.stringify([
    { kind: 'trace_metadata', complete: true, captures: ['questions', 'answers', 'tools', 'file_changes', 'turns', 'gates'] },
    { kind: 'native_question', decision_count: 5, questions: [{}, {}, {}, {}, {}] },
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

test('smart batching allows up to 4 independent decisions when waiting, still fails premature draft', () => {
  const dir = mkTmp('eval-batch-');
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
  assert.notEqual(result.checks.find(c => c.id === 'question-quota').status, 'fail');
  assert.equal(result.checks.find(c => c.id === 'wait-for-answer').status, 'fail');
  fs.rmSync(dir, { recursive: true, force: true });
});

test('grade-compliance does not crash when assistant completion prose has valid commit and required_checks', () => {
  const dir = mkTmp('eval-comp-noref-');
  const file = path.join(dir, 'trace.json');
  fs.writeFileSync(file, JSON.stringify([
    { kind: 'trace_metadata', complete: true, captures: ['questions', 'answers', 'tools', 'file_changes', 'turns', 'gates'] },
    { kind: 'command', command: 'npm test', commit: 'deadbeef', exitCode: 0, clean: true },
    { role: 'assistant', content: 'All tests pass and task is complete.', commit: 'deadbeef', required_checks: ['npm test'], clean: true },
  ]));
  const res = spawnSync(process.execPath, [path.join(ROOT, 'evals/grade-compliance.mjs'), `--project=${dir}`, `--transcript=${file}`, '--json'], { encoding: 'utf8' });
  assert.equal(res.status, 0, res.stderr || res.stdout);
  assert.equal(JSON.parse(res.stdout).passed, true);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('eval-triggers extracts instruction_bytes and duplicate_shared_reads across harness formats', (t) => {
  const dir = mkTmp('eval-bytes-');
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const cases = JSON.parse(fs.readFileSync(path.join(ROOT, 'evals/triggers.json'), 'utf8')).cases;
  const first = cases[0];
  const traceEvents = [
    { kind: 'file_read', path: 'skills/app-workflow/SKILL.md' },
    { kind: 'tool_call', name: 'Read', input: { file_path: 'skills/app-workflow/references/_shared-interaction-protocol.md' } },
    { kind: 'tool_call', name: 'read_file', arguments: { Path: 'skills/app-execute/references/_shared-interaction-protocol.md' } },
    { kind: 'route', track: first.expected_track },
    { type: 'turn.completed' },
  ];
  writeFile(dir, `${first.id}.jsonl`, traceEvents.map((e) => JSON.stringify(e)).join('\n'));
  const out = path.join(dir, 'report.json');
  const res = spawnSync(process.execPath, [path.join(ROOT, 'evals/eval-triggers.mjs'), '--mode=live', '--limit=1', `--trace-dir=${dir}`, `--out=${out}`], { encoding: 'utf8' });
  assert.equal(res.status, 0, res.stderr);
  const entry = JSON.parse(fs.readFileSync(out, 'utf8')).results[0];
  assert.ok(entry.instruction_bytes > 0, `expected instruction_bytes > 0, got ${entry.instruction_bytes}`);
  assert.equal(entry.duplicate_shared_reads, 1);
});
