#!/usr/bin/env node
/**
 * summarize.mjs — Reads benchmark CSV results and generates bench/RESULTS.md.
 * Computes medians per (scenario, system, harness, model) and evaluates the
 * 3 beat-superpowers criteria honestly (no fabricated numbers when empty).
 *
 * Usage:
 *   node bench/summarize.mjs [--input=bench/results.csv] [--out=bench/RESULTS.md]
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function parseArgs(argv) {
  const args = {
    input: path.join(__dirname, 'results.csv'),
    out: path.join(__dirname, 'RESULTS.md'),
  };
  for (const a of argv) {
    if (a.startsWith('--input=')) args.input = path.resolve(a.slice(8));
    else if (a.startsWith('--out=')) args.out = path.resolve(a.slice(6));
    else if (a === '--help' || a === '-h') {
      console.log('Usage: node bench/summarize.mjs [--input=bench/results.csv] [--out=bench/RESULTS.md]');
      process.exit(0);
    }
  }
  return args;
}

function parseCsvLine(line) {
  const cols = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"' && line[i + 1] === '"') {
      cur += '"';
      i += 1;
    } else if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      cols.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  cols.push(cur);
  return cols;
}

function loadRows(csvPath) {
  if (!fs.existsSync(csvPath)) return [];
  const lines = fs
    .readFileSync(csvPath, 'utf8')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length <= 1) return [];
  const headers = parseCsvLine(lines[0]);
  return lines.slice(1).map((line) => {
    const vals = parseCsvLine(line);
    const row = {};
    headers.forEach((h, idx) => {
      row[h] = vals[idx] ?? '';
    });
    return row;
  });
}

function toNum(v) {
  if (v === '' || v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function toBoolNum(v) {
  const s = String(v ?? '').trim().toLowerCase();
  if (s === 'true' || s === '1' || s === 'yes') return 1;
  if (s === 'false' || s === '0' || s === 'no') return 0;
  return null;
}

function median(values) {
  const nums = values.filter((v) => v !== null).sort((a, b) => a - b);
  if (nums.length === 0) return null;
  const mid = Math.floor(nums.length / 2);
  return nums.length % 2 === 0 ? (nums[mid - 1] + nums[mid]) / 2 : nums[mid];
}

function fmt(v, digits = 1) {
  if (v === null || v === undefined) return 'NA';
  return Number.isInteger(v) ? String(v) : v.toFixed(digits);
}

function buildReport(rows, inputLabel) {
  const lines = [
    '# Benchmark Results',
    '',
    `Source: \`${inputLabel}\``,
    '',
  ];

  if (rows.length === 0) {
    lines.push(
      '> [!NOTE]',
      '> **Awaiting live harness runs — no fabricated results.**',
      '> Copy `bench/results-template.csv` to `bench/results.csv`, run the benchmark procedure in `bench/README.md`, and re-run `node bench/summarize.mjs`.',
      '',
      '## Beat-`superpowers` Criteria',
      '1. **Higher or equal median acceptance rate** on each compared scenario (`app-skills` >= `superpowers`).',
      '2. **Lower or equal median interventions** with approval stops within track cap.',
      '3. **Committed E2E & NFR pass rate** higher or equal (`e2e_committed` + `nfr_passed`).',
      ''
    );
    return lines.join('\n');
  }

  const groups = new Map();
  for (const r of rows) {
    const key = [r.scenario, r.system, r.harness, r.model].join('|');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(r);
  }

  const summaries = [];
  for (const [key, items] of groups.entries()) {
    const [scenario, system, harness, model] = key.split('|');
    const accRates = items.map((i) => {
      const p = toNum(i.acceptance_passed);
      const t = toNum(i.acceptance_total);
      return p !== null && t !== null && t > 0 ? (p / t) * 100 : null;
    });
    summaries.push({
      scenario,
      system,
      harness,
      model,
      runs: items.length,
      acceptancePct: median(accRates),
      bugs: median(items.map((i) => toNum(i.bugs_remaining))),
      e2eRate: median(items.map((i) => toBoolNum(i.e2e_committed))),
      nfrRate: median(items.map((i) => toBoolNum(i.nfr_passed))),
      wallMin: median(items.map((i) => toNum(i.wall_minutes))),
      interventions: median(items.map((i) => toNum(i.interventions))),
      approvalStops: median(items.map((i) => toNum(i.approval_stops))),
    });
  }

  lines.push(
    '## Median Results',
    '',
    '| Scenario | System | Harness | Model | Runs | Acceptance % | Bugs | E2E | NFR | Wall (m) | Interventions | Stops |',
    '|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|'
  );
  for (const s of summaries) {
    lines.push(
      `| ${s.scenario} | ${s.system} | ${s.harness} | ${s.model} | ${s.runs} | ${fmt(s.acceptancePct)} | ${fmt(s.bugs)} | ${fmt(s.e2eRate)} | ${fmt(s.nfrRate)} | ${fmt(s.wallMin)} | ${fmt(s.interventions)} | ${fmt(s.approvalStops)} |`
    );
  }
  lines.push('');

  // Pairwise beat-superpowers evaluation per (scenario, harness, model)
  lines.push('## Beat-`superpowers` Criteria Check', '');
  const pairKeys = new Map();
  for (const s of summaries) {
    const pk = [s.scenario, s.harness, s.model].join('|');
    if (!pairKeys.has(pk)) pairKeys.set(pk, {});
    pairKeys.get(pk)[s.system] = s;
  }

  let anyPair = false;
  for (const [pk, pair] of pairKeys.entries()) {
    const app = pair['app-skills'];
    const sup = pair['superpowers'];
    if (!app || !sup) continue;
    anyPair = true;
    const c1 = app.acceptancePct !== null && sup.acceptancePct !== null && app.acceptancePct >= sup.acceptancePct;
    const c2 = app.interventions !== null && sup.interventions !== null && app.interventions <= sup.interventions;
    const c3 = app.e2eRate !== null && sup.e2eRate !== null && app.nfrRate !== null && sup.nfrRate !== null
      && app.e2eRate >= sup.e2eRate && app.nfrRate >= sup.nfrRate;
    const status = c1 && c2 && c3 ? 'PASS' : 'FAIL';
    lines.push(
      `- **${pk}**: **${status}** — acceptance (${fmt(app.acceptancePct)}% vs ${fmt(sup.acceptancePct)}%), interventions (${fmt(app.interventions)} vs ${fmt(sup.interventions)}), E2E/NFR (${fmt(app.e2eRate)}/${fmt(app.nfrRate)} vs ${fmt(sup.e2eRate)}/${fmt(sup.nfrRate)})`
    );
  }
  if (!anyPair) {
    lines.push('- No matched `(scenario, harness, model)` pairs comparing `app-skills` vs `superpowers` yet.');
  }
  lines.push('');

  return lines.join('\n');
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const rows = loadRows(args.input);
  const inputLabel = path.relative(process.cwd(), args.input).replace(/\\/g, '/');
  const md = buildReport(rows, inputLabel);
  fs.mkdirSync(path.dirname(args.out), { recursive: true });
  fs.writeFileSync(args.out, md, 'utf8');
  console.log(`Wrote benchmark summary to ${args.out} (${rows.length} row(s)).`);
}

main();
