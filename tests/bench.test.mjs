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
