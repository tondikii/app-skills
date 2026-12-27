import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const configurationKeys = [
  'harness', 'client', 'version', 'model', 'reasoning', 'permissionMode',
  'auxiliarySkillsRef', 'invocation', 'fixtureRef', 'briefRef', 'answersRef',
];
const metricNames = [
  'activeMinutes', 'userWaitMinutes', 'totalMinutes', 'toolCalls',
  'retries', 'interventions', 'tokensIn', 'tokensOut',
];
const rating = value => [0, 1, 2].includes(value);
const nonblank = value => typeof value === 'string' && value.trim().length > 0;
const cited = entry => Array.isArray(entry?.citations) && entry.citations.some(nonblank);
const sum = values => values.reduce((total, value) => total + value, 0);
const measured = value => Number.isFinite(value) && value >= 0;

export function scoreRun(run, casesById) {
  const scenario = casesById.get(run.caseId);
  if (!scenario) throw new Error('Unknown case: ' + run.caseId);

  const failures = [];
  const gaps = [];
  const skillResults = {};
  const numbers = [];
  for (const id of scenario.skills) {
    const entry = run.skills?.[id];
    const complete = rating(entry?.outcome) && rating(entry?.evidence);
    if (complete) numbers.push(entry.outcome + entry.evidence);

    let status = 'pass';
    let reason = null;
    if (entry?.load === 'bypassed') {
      reason = 'required skill bypassed';
      status = 'fail';
    } else if (entry?.load === 'observed' && nonblank(entry.loadedRef) && entry.loadedRef !== run.skillRef) {
      reason = 'loaded revision differs from assigned revision';
      status = 'fail';
    } else if ([entry?.outcome, entry?.evidence].some(value => rating(value) && value < 2)) {
      reason = 'outcome or verification falls below 2';
      status = 'fail';
    } else if (!complete || !cited(entry) || entry?.load !== 'observed' || !nonblank(entry.loadedRef)) {
      reason = 'missing rating, citation or assigned skill load evidence';
      status = 'inconclusive';
    }
    skillResults[id] = { status: run.setup === 'valid' ? status : 'inconclusive', reason };
    if (status === 'fail') failures.push(id + ': ' + reason);
    if (status === 'inconclusive') gaps.push(id + ': ' + reason);
  }

  let planningTotal = null;
  let qualityScore = numbers.length === scenario.skills.length ? sum(numbers) / (4 * scenario.skills.length) : null;
  if (run.caseId === 'pantry-planning') {
    const rows = Array.from({ length: 8 }, (_, index) => run.planning?.[index]);
    if (rows.every(row => rating(row?.score))) planningTotal = sum(rows.map(row => row.score));
    qualityScore = planningTotal === null ? null : planningTotal / 16;
    if (rows.some(row => row?.score === 0) || (planningTotal !== null && planningTotal < 14)) {
      failures.push('planning rubric below floor');
    }
    if (planningTotal === null || !rows.every(cited)) gaps.push('incomplete planning rubric evidence');
  }

  if (run.checkpoint === 'failed') failures.push('checkpoint failed');
  else if (run.checkpoint !== 'reached') gaps.push('checkpoint unobserved');
  if (run.approval === 'fail') failures.push('approval failed');
  else if (run.approval !== 'pass') gaps.push('approval unconfirmed');
  if (run.materialFindings?.length) failures.push('material findings recorded');

  const valid = run.setup === 'valid';
  const status = !valid ? 'inconclusive' : failures.length ? 'fail' : gaps.length ? 'inconclusive' : 'pass';
  const reasons = [...(!valid ? ['setup unavailable'] : []), ...failures, ...gaps];
  return { status, skillResults, planningTotal, qualityScore, reasons };
}

function median(values) {
  const sorted = values.filter(measured).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function armSummary(rows) {
  const counts = { pass: 0, fail: 0, inconclusive: 0 };
  for (const row of rows) counts[row.score.status]++;
  return {
    counts,
    medianQuality: median(rows.filter(row => row.score.status !== 'inconclusive').map(row => row.score.qualityScore)),
    medianMetrics: Object.fromEntries(metricNames.map(key => [key, median(rows.map(row => row.metrics[key]))])),
  };
}

function summarizeGroup(group) {
  const observable = [];
  const matchIssues = [];
  let matchedPairs = 0;
  for (const [pair, arms] of group.pairs) {
    const { baseline, candidate } = arms;
    if (!baseline || !candidate) {
      matchIssues.push({ pair, reason: 'missing ' + (baseline ? 'candidate' : 'baseline') });
      continue;
    }
    matchedPairs++;
    if ([baseline, candidate].every(row => row.score.status !== 'inconclusive')) {
      observable.push(arms);
    } else {
      matchIssues.push({ pair, reason: 'inconclusive outcome' });
    }
  }

  const baseline = armSummary(group.rows.filter(row => row.arm === 'baseline'));
  const candidate = armSummary(group.rows.filter(row => row.arm === 'candidate'));
  const comparable = observable.length >= 3;
  const qualityPairs = observable.filter(({ baseline, candidate }) =>
    [baseline, candidate].every(row => measured(row.score.qualityScore)));
  const matchedQuality = Object.fromEntries(['baseline', 'candidate'].map(arm => [
    arm, median(qualityPairs.map(pair => pair[arm].score.qualityScore)),
  ]));
  const observableCandidates = candidate.counts.pass + candidate.counts.fail;
  const candidatePassRate = observableCandidates ? candidate.counts.pass / observableCandidates : null;
  const qualityRetained = qualityPairs.length >= 3 && candidatePassRate >= 2 / 3 &&
    matchedQuality.candidate >= matchedQuality.baseline;

  const timed = observable.filter(({ baseline, candidate }) =>
    [baseline, candidate].every(row => measured(row.metrics.activeMinutes)));
  const matchedActiveMinutes = Object.fromEntries(['baseline', 'candidate'].map(arm => [
    arm, median(timed.map(pair => pair[arm].metrics.activeMinutes)),
  ]));
  const activeDeltaPercent = timed.length >= 3 && matchedActiveMinutes.baseline > 0
    ? 100 * (matchedActiveMinutes.candidate / matchedActiveMinutes.baseline - 1)
    : null;
  return {
    caseId: group.caseId, configuration: group.configuration, baseline, candidate,
    matchedPairs, observablePairs: observable.length, qualityPairs: qualityPairs.length, timedPairs: timed.length, matchIssues,
    comparable, matchedQuality, candidatePassRate, qualityRetained, matchedActiveMinutes, activeDeltaPercent,
    reviewActiveTime: activeDeltaPercent !== null && activeDeltaPercent > 10 + 1e-9,
    speedImprovement: qualityRetained && activeDeltaPercent !== null && activeDeltaPercent < 0 &&
      group.rows.filter(row => row.arm === 'candidate').every(row =>
        row.approval === 'pass' && !row.materialFindings?.length),
  };
}

export function summarizeRuns(runs, casesById) {
  if (!Array.isArray(runs)) throw new Error('Expected an array of run records');
  const groups = new Map();
  const coverage = new Map();
  const inventory = [...new Set([...casesById.values()].flatMap(entry => entry.skills))].sort();
  const attempts = runs.map(run => {
    if (!run || !['baseline', 'candidate'].includes(run.arm) ||
        !Number.isSafeInteger(run.pair) || run.pair < 1 || !nonblank(run.skillRef) ||
        !configurationKeys.every(key => nonblank(run.configuration?.[key]))) {
      throw new Error('Invalid run identity or incomplete configuration');
    }
    const score = scoreRun(run, casesById);
    const configuration = Object.fromEntries(configurationKeys.map(key => [key, run.configuration[key]]));
    const key = JSON.stringify([run.caseId, configuration]);
    if (!groups.has(key)) groups.set(key, { caseId: run.caseId, configuration, rows: [], pairs: new Map() });
    const group = groups.get(key);
    if (!group.pairs.has(run.pair)) group.pairs.set(run.pair, {});
    const arms = group.pairs.get(run.pair);
    if (arms[run.arm]) throw new Error('Duplicate run identity: ' + key + ' / ' + run.pair + ' / ' + run.arm);

    const metrics = Object.fromEntries(metricNames.map(name => [
      name, measured(run.metrics?.[name]) ? run.metrics[name] : null,
    ]));
    const attempt = { ...run, configuration, metrics, score };
    arms[run.arm] = attempt;
    group.rows.push(attempt);

    const { harness } = configuration;
    if (!coverage.has(harness)) coverage.set(harness, Object.fromEntries(inventory.map(id => [id, false])));
    if (run.arm === 'candidate' && run.setup === 'valid' && run.checkpoint === 'reached' &&
        run.approval === 'pass' && !run.materialFindings?.length) {
      for (const [id, result] of Object.entries(score.skillResults)) {
        if (result.status === 'pass') coverage.get(harness)[id] = true;
      }
    }
    return attempt;
  });

  const comparisons = [...groups.values()].map(summarizeGroup);
  const coverageGaps = [...coverage].flatMap(([harness, cells]) =>
    inventory.filter(id => !cells[id]).map(skill => ({ harness, skill })));
  return {
    attempts, groups: comparisons, coverage: Object.fromEntries(coverage), coverageGaps,
    parity: comparisons.length > 0 && coverageGaps.length === 0 &&
      comparisons.every(group => group.qualityRetained),
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const arg = process.argv[2];
    if (process.argv.length !== 3 || !arg?.startsWith('--runs=') || arg.length <= 7) {
      throw new Error('Usage: node bench/skill-quality/score.mjs --runs=<path>');
    }
    const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
    const catalog = new Map(read(new URL('./cases.json', import.meta.url)).map(entry => [entry.id, entry]));
    console.log(JSON.stringify(summarizeRuns(read(arg.slice(7)), catalog), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
