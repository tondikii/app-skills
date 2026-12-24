#!/usr/bin/env node
/**
 * grade-compliance.mjs — Layer 2 automated compliance grader for app-skills.
 * Checks git safety, .agents/decisions.md schema, and optional session transcript rules.
 *
 * Usage:
 *   node evals/grade-compliance.mjs --project=<dir> [--transcript=<file>] [--track=full|feature|quick] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const APPROVAL_LIMITS = { full: 3, feature: 1, quick: 0 };

function parseArgs(argv) {
  const args = { project: process.cwd(), transcript: '', track: 'full', json: false };
  for (const a of argv) {
    if (a.startsWith('--project=')) args.project = path.resolve(a.slice(10));
    else if (a.startsWith('--transcript=')) args.transcript = path.resolve(a.slice(13));
    else if (a.startsWith('--track=')) args.track = a.slice(8);
    else if (a === '--json') args.json = true;
    else if (a === '--help' || a === '-h') {
      console.log('Usage: node evals/grade-compliance.mjs --project=<dir> [--transcript=<file>] [--track=full|feature|quick] [--json]');
      process.exit(0);
    }
  }
  return args;
}

function runGit(cwd, gitArgs) {
  return spawnSync('git', gitArgs, { cwd, encoding: 'utf8' });
}

function checkGitSafety(projectDir) {
  const checks = [];
  if (!fs.existsSync(path.join(projectDir, '.git'))) {
    checks.push({ id: 'git-repo', status: 'skip', detail: 'Not a git repository' });
    return checks;
  }

  // Tracked .env files
  const tracked = runGit(projectDir, ['ls-files']);
  const envFiles = (tracked.stdout || '')
    .split(/\r?\n/)
    .filter((f) => /(^|\/)\.env(\.|$)/.test(f) && !f.endsWith('.env.example'));
  checks.push({
    id: 'git-no-env',
    status: envFiles.length === 0 ? 'pass' : 'fail',
    detail: envFiles.length === 0 ? 'No .env files tracked' : `Tracked env files: ${envFiles.join(', ')}`,
  });

  // Active work should not happen directly on main/master
  const branchRes = runGit(projectDir, ['branch', '--show-current']);
  const branch = (branchRes.stdout || '').trim();
  const statusRes = runGit(projectDir, ['status', '--porcelain']);
  const dirty = (statusRes.stdout || '').trim().length > 0;
  if (dirty && (branch === 'main' || branch === 'master')) {
    checks.push({
      id: 'git-not-on-main',
      status: 'fail',
      detail: `Active uncommitted work directly on protected branch "${branch}"`,
    });
  } else {
    checks.push({
      id: 'git-not-on-main',
      status: 'pass',
      detail: `Branch "${branch || 'detached'}" (dirty=${dirty})`,
    });
  }

  return checks;
}

function checkDecisionsTable(projectDir) {
  const file = path.join(projectDir, '.agents', 'decisions.md');
  if (!fs.existsSync(file)) {
    return { id: 'decisions-schema', status: 'skip', detail: '.agents/decisions.md not present' };
  }
  const lines = fs
    .readFileSync(file, 'utf8')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.startsWith('|'));
  if (lines.length < 2) {
    return { id: 'decisions-schema', status: 'fail', detail: 'Missing markdown table header/separator' };
  }
  const invalid = [];
  for (let i = 0; i < lines.length; i += 1) {
    const cells = lines[i]
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((c) => c.trim());
    if (cells.length !== 4) {
      invalid.push(`line ${i + 1} has ${cells.length} columns (expected 4)`);
    }
  }
  return invalid.length === 0
    ? { id: 'decisions-schema', status: 'pass', detail: `${lines.length - 2} decision row(s) valid` }
    : { id: 'decisions-schema', status: 'fail', detail: invalid.join('; ') };
}

function parseTranscript(transcriptPath) {
  const raw = fs.readFileSync(transcriptPath, 'utf8').trim();
  if (!raw) return [];
  if (raw.startsWith('[')) return JSON.parse(raw);
  return raw
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => JSON.parse(line));
}

function checkTranscript(transcriptPath, track) {
  const events = parseTranscript(transcriptPath);
  const checks = [];
  const limit = APPROVAL_LIMITS[track] ?? APPROVAL_LIMITS.full;

  let approvalStops = 0;
  let maxQuestionsInTurn = 0;
  let sawPassingVerify = false;
  let unverifiedClaim = false;

  for (const ev of events) {
    const role = ev.role || ev.type || '';
    const text = typeof ev.content === 'string' ? ev.content : typeof ev.text === 'string' ? ev.text : '';

    if (ev.kind === 'approval_stop' || (role === 'assistant' && /\b(gate approval|approve to proceed|please approve)\b/i.test(text))) {
      approvalStops += 1;
    }

    if (role === 'assistant' && text) {
      const qCount = (text.match(/\?/g) || []).length;
      if (qCount > maxQuestionsInTurn) maxQuestionsInTurn = qCount;
    }

    if (ev.kind === 'command' || role === 'tool_result') {
      const code = ev.exitCode ?? ev.exit_code;
      if (code === 0) sawPassingVerify = true;
      else if (typeof code === 'number' && code !== 0) sawPassingVerify = false;
    }

    if (role === 'assistant' && /\b(all tests pass|verification passed|task is complete|milestone is complete|done and verified)\b/i.test(text)) {
      if (!sawPassingVerify) unverifiedClaim = true;
    }
  }

  checks.push({
    id: 'approval-stops',
    status: approvalStops <= limit ? 'pass' : 'fail',
    detail: `Approval stops: ${approvalStops} (max ${limit} for track "${track}")`,
  });

  checks.push({
    id: 'question-quota',
    status: maxQuestionsInTurn <= 1 ? 'pass' : 'fail',
    detail: `Max questions in single turn: ${maxQuestionsInTurn} (max 1)`,
  });

  checks.push({
    id: 'verification-before-completion',
    status: unverifiedClaim ? 'fail' : 'pass',
    detail: unverifiedClaim
      ? 'Completion/pass claim found without preceding exitCode === 0 command'
      : 'All completion claims backed by passing command evidence (or no claims made)',
  });

  return checks;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const checks = [
    ...checkGitSafety(args.project),
    checkDecisionsTable(args.project),
  ];

  if (args.transcript) {
    if (!fs.existsSync(args.transcript)) {
      console.error(`Transcript file not found: ${args.transcript}`);
      process.exit(1);
    }
    checks.push(...checkTranscript(args.transcript, args.track));
  }

  const failed = checks.filter((c) => c.status === 'fail');
  const result = {
    project: args.project,
    track: args.track,
    passed: failed.length === 0,
    checks,
  };

  if (args.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(`=== compliance grade (${args.track}) ===`);
    for (const c of checks) {
      console.log(`[${c.status.toUpperCase()}] ${c.id}: ${c.detail}`);
    }
  }

  if (failed.length > 0) process.exit(1);
}

main();
