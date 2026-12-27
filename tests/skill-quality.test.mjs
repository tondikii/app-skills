import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

import { scoreRun, summarizeRuns } from '../bench/skill-quality/score.mjs';

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const skillsIn = (path) => {
  const directory = new URL(path, import.meta.url);
  return fs.readdirSync(directory).filter(name => fs.existsSync(new URL(name + '/SKILL.md', directory)));
};

test('quality cases cover exactly the shipped skill inventory', () => {
  const cases = JSON.parse(read('../bench/skill-quality/cases.json'));
  const readme = read('../bench/skill-quality/README.md');
  const shipped = [...skillsIn('../skills/'), ...skillsIn('../skills/app-plan/assets/project-kit/skills/')];
  assert.deepEqual([...new Set(cases.flatMap(entry => entry.skills))].sort(), shipped.sort());
  assert.equal(new Set(cases.map(entry => entry.id)).size, cases.length);
  for (const { id, checkpoint } of cases) {
    assert.ok(readme.split(/\r?\n/).includes('## ' + id));
    assert.ok(checkpoint.trim());
  }
});

const casesById = new Map(JSON.parse(read('../bench/skill-quality/cases.json')).map(entry => [entry.id, entry]));
const rubricRow = score => ({ score, citations: ['artifact.md#section'] });

function sample(caseId = 'pantry-planning', arm = 'candidate', pair = 1, activeMinutes = 10) {
  const skillRef = arm + '-ref';
  return {
    caseId, arm, pair, skillRef,
    configuration: {
      harness: 'codex', client: 'cli', version: '1', model: 'model-a', reasoning: 'medium',
      permissionMode: 'default', auxiliarySkillsRef: 'none', invocation: 'native',
      fixtureRef: 'seed-tree', briefRef: 'brief', answersRef: 'answers',
    },
    setup: 'valid', checkpoint: 'reached', approval: 'pass', materialFindings: [],
    skills: Object.fromEntries(casesById.get(caseId).skills.map(id => [id, {
      load: 'observed', loadedRef: skillRef, outcome: 2, evidence: 2, citations: ['trace#tool', 'artifact.md'],
    }])),
    planning: Array.from({ length: 8 }, () => rubricRow(2)),
    metrics: { activeMinutes },
  };
}

test('scoring applies both the planning floor and each required skill criterion', () => {
  const complete = sample();
  assert.equal(scoreRun(complete, casesById).status, 'pass');
  assert.equal(scoreRun(complete, casesById).planningTotal, 16);
  complete.planning[0] = rubricRow(0);
  assert.equal(scoreRun(complete, casesById).planningTotal, 14);
  assert.equal(scoreRun(complete, casesById).status, 'fail');

  const quick = sample('pantry-quick');
  quick.skills['app-execute'].evidence = 1;
  assert.equal(scoreRun(quick, casesById).status, 'fail');
  assert.equal(scoreRun(quick, casesById).qualityScore, 0.875);
});

test('observed failures take priority over missing telemetry', () => {
  const run = sample();
  run.skills['app-workflow'].load = 'unobserved';
  run.skills['app-workflow'].loadedRef = null;
  assert.equal(scoreRun(run, casesById).status, 'inconclusive');
  run.metrics = {};
  run.checkpoint = 'failed';
  assert.equal(scoreRun(run, casesById).status, 'fail');
  run.checkpoint = 'unobserved';
  run.skills['app-workflow'].load = 'bypassed';
  assert.equal(scoreRun(run, casesById).status, 'fail');
  run.setup = 'unavailable';
  assert.equal(scoreRun(run, casesById).status, 'inconclusive');
});

test('coverage is per harness and runs from different models stay unmatched', () => {
  const baseline = sample('workflow-resume', 'baseline');
  const candidate = sample('workflow-resume');
  candidate.configuration.model = 'model-b';
  const other = sample('prepare-refresh');
  other.configuration.harness = 'opencode';
  const report = summarizeRuns([baseline, candidate, other], casesById);
  assert.equal(report.attempts.length, 3);
  assert.equal(report.groups.every(group => group.matchedPairs === 0 && group.activeDeltaPercent === null), true);
  assert.equal(report.coverage.codex['app-workflow'], true);
  assert.equal(report.coverage.opencode['app-prepare'], true);
  assert.equal(Object.values(report.coverage.codex).filter(Boolean).length, 1);
  assert.equal(Object.values(report.coverage.opencode).filter(Boolean).length, 1);
  assert.equal(Object.keys(report.coverage.codex).length, 12);
  assert.equal(Object.keys(report.coverage.opencode).length, 12);
  assert.throws(() => summarizeRuns([candidate, candidate], casesById), /duplicate/i);
});

test('three observable matched pairs support comparison and flag active time increases above 10%', () => {
  const runs = [1, 2, 3].flatMap(pair => [
    sample('pantry-quick', 'baseline', pair, 10),
    sample('pantry-quick', 'candidate', pair, 11.1),
  ]);
  const pilot = summarizeRuns(runs.slice(0, 2), casesById).groups[0];
  assert.equal(pilot.comparable, false);
  assert.equal(pilot.activeDeltaPercent, null);
  const group = summarizeRuns(runs, casesById).groups[0];
  assert.equal(group.matchedPairs, 3);
  assert.equal(group.comparable, true);
  assert.equal(group.reviewActiveTime, true);
  assert.equal(group.speedImprovement, false);
});

test('quality comparisons require three complete numeric pairs', () => {
  const runs = [1, 2, 3].flatMap(pair => [
    sample('pantry-quick', 'baseline', pair),
    sample('pantry-quick', 'candidate', pair),
  ]);
  for (const index of [0, 3]) {
    runs[index].checkpoint = 'failed';
    runs[index].skills['app-execute'].evidence = null;
  }
  const group = summarizeRuns(runs, casesById).groups[0];
  assert.equal(group.observablePairs, 3);
  assert.equal(group.qualityPairs, 1);
  assert.equal(group.candidate.counts.fail, 1);
  assert.equal(group.qualityRetained, false);
});
