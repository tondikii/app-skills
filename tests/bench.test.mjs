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

test('pantry-base fixture tests pass', () => {
  const res = spawnSync(process.execPath, ['--test', 'tests/'], {
    cwd: path.join(ROOT, 'bench', 'fixtures', 'pantry-base'),
    encoding: 'utf8',
  });
  assert.equal(res.status, 0, res.stderr || res.stdout);
});

test('init-brownfield-fixture initializes git repo on main with bench-base tag', () => {
  const target = path.join(mkTmp('bench-init-'), 'pantry');
  const res = spawnSync(process.execPath, [path.join(ROOT, 'bench/init-brownfield-fixture.mjs'), `--out=${target}`], {
    encoding: 'utf8',
  });
  assert.equal(res.status, 0, res.stderr || res.stdout);
  const tag = spawnSync('git', ['tag', '--list', 'bench-base'], { cwd: target, encoding: 'utf8' });
  assert.equal(tag.stdout.trim(), 'bench-base');
  const branch = spawnSync('git', ['branch', '--show-current'], { cwd: target, encoding: 'utf8' });
  assert.equal(branch.stdout.trim(), 'main');
  fs.rmSync(path.dirname(target), { recursive: true, force: true });
});

test('summarize.mjs handles empty CSV honestly without fabricating results', () => {
  const dir = mkTmp('bench-sum-empty-');
  const outMd = path.join(dir, 'RESULTS.md');
  const res = spawnSync(
    process.execPath,
    [path.join(ROOT, 'bench/summarize.mjs'), `--input=${path.join(ROOT, 'bench/results-template.csv')}`, `--out=${outMd}`],
    { encoding: 'utf8' }
  );
  assert.equal(res.status, 0, res.stderr || res.stdout);
  const md = fs.readFileSync(outMd, 'utf8');
  assert.match(md, /Awaiting live harness runs — no fabricated results/i);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('summarize.mjs computes medians and evaluates beat-superpowers criteria', () => {
  const dir = mkTmp('bench-sum-data-');
  const csv = path.join(dir, 'results.csv');
  const outMd = path.join(dir, 'RESULTS.md');
  fs.writeFileSync(
    csv,
    [
      'date,scenario,system,system_ref,harness,model,run,acceptance_passed,acceptance_total,bugs_remaining,e2e_committed,nfr_passed,tokens_in,tokens_out,wall_minutes,interventions,approval_stops,notes',
      '2026-12-25,brownfield-feature,app-skills,v2.0.0,claude,sonnet,1,9,10,0,true,true,1000,500,12,1,1,ok',
      '2026-12-25,brownfield-feature,app-skills,v2.0.0,claude,sonnet,2,10,10,0,true,true,1100,520,14,1,1,ok',
      '2026-12-25,brownfield-feature,superpowers,sha-abc,claude,sonnet,1,7,10,2,false,false,1500,700,18,3,2,ok',
      '2026-12-25,brownfield-feature,superpowers,sha-abc,claude,sonnet,2,8,10,1,false,false,1600,720,20,4,2,ok',
    ].join('\n'),
    'utf8'
  );

  const res = spawnSync(process.execPath, [path.join(ROOT, 'bench/summarize.mjs'), `--input=${csv}`, `--out=${outMd}`], {
    encoding: 'utf8',
  });
  assert.equal(res.status, 0, res.stderr || res.stdout);
  const md = fs.readFileSync(outMd, 'utf8');
  assert.match(md, /\| 95 \|/);
  assert.match(md, /\| 75 \|/);
  assert.match(md, /\*\*PASS\*\*/);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('polish report uses matched, equivalent pairs and preserves missing metrics', t => {
  const dir = mkTmp('bench-polish-');
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const csv = path.join(dir, 'results.csv');
  const out = path.join(dir, 'results.md');
  const header = 'scenario,system,system_ref,harness,harness_version,model,reasoning,fixture,brief_ref,answers_ref,cache,criteria_ref,pair,order,quality,tokens_in,tokens_cached_in,tokens_out,active_minutes,user_wait_minutes,wall_minutes,tool_calls,retries,interventions,instruction_bytes';
  const rows = [1, 2, 3].flatMap(pair => [
    `pantry-quick,baseline,292cd1a,codex,0.180,m,medium,pantry@1,b@1,a@1,cold,q@1,${pair},${pair === 2 ? 2 : 1},pass,100,NA,50,10,2,12,6,1,0,1000`,
    `pantry-quick,candidate,abcdef1,codex,0.180,m,medium,pantry@1,b@1,a@1,cold,q@1,${pair},${pair === 2 ? 1 : 2},pass,80,20,40,8,2,10,5,0,0,750`,
  ]);
  fs.writeFileSync(csv, [header, ...rows].join('\n'));
  const res = spawnSync(process.execPath, [path.join(ROOT, 'bench/summarize.mjs'), `--input=${csv}`, `--out=${out}`], { encoding: 'utf8' });
  assert.equal(res.status, 0, res.stderr);
  const report = fs.readFileSync(out, 'utf8');
  assert.match(report, /292cd1a.*0\.180.*medium.*pantry@1/);
  assert.match(report, /Input.*Cached input.*Output/);
  assert.match(report, /pantry-quick.*\*\*PASS\*\*/);
  fs.writeFileSync(csv, [header, ...rows.slice(0, -1), rows.at(-1).replace(',pass,', ',fail,')].join('\n'));
  spawnSync(process.execPath, [path.join(ROOT, 'bench/summarize.mjs'), `--input=${csv}`, `--out=${out}`]);
  assert.match(fs.readFileSync(out, 'utf8'), /pantry-quick.*\*\*INCONCLUSIVE\*\*/);
});
