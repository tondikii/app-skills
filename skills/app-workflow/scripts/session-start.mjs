#!/usr/bin/env node
// Optional, read-only, fail-open SessionStart hook for app-skills v2.
// Zero dependencies. Node >= 18.
// Usage: node .agents/bin/session-start.mjs [--harness=antigravity|claude|plain] [--root=<dir>]
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
let harness = 'plain';
let rootArg = null;
for (const a of argv) {
  if (a.startsWith('--harness=')) harness = a.slice(10).trim().toLowerCase();
  else if (a.startsWith('--root=')) rootArg = path.resolve(a.slice(7));
}

function emitEmpty() {
  if (harness === 'antigravity' || harness === 'claude') {
    process.stdout.write('{}\n');
  }
}

function resolveRoot() {
  if (rootArg) return rootArg;
  if (!process.stdin.isTTY) {
    try {
      const raw = fs.readFileSync(0, 'utf8').trim();
      if (raw) {
        const payload = JSON.parse(raw);
        if (payload && typeof payload.cwd === 'string' && payload.cwd.trim()) {
          return path.resolve(payload.cwd);
        }
        if (payload && Array.isArray(payload.workspacePaths) && typeof payload.workspacePaths[0] === 'string' && payload.workspacePaths[0].trim()) {
          return path.resolve(payload.workspacePaths[0]);
        }
      }
    } catch {
      // Fail-open on stdin errors / non-JSON payloads
    }
  }
  const cwd = process.cwd();
  // Antigravity executes hooks.json commands with cwd set to .agents/
  if (path.basename(cwd) === '.agents') return path.dirname(cwd);
  return cwd;
}

function readDecisionsSummary(root) {
  const file = path.join(root, '.agents', 'decisions.md');
  if (!fs.existsSync(file)) return null;
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  const rows = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line.startsWith('|') || !line.endsWith('|')) continue;
    const cols = line.slice(1, -1).split('|').map((c) => c.trim());
    if (cols.length < 4) continue;
    if (/^Date$/i.test(cols[0]) || /^-+$/.test(cols[0].replace(/\s+/g, ''))) continue;
    rows.push(cols[1]);
  }
  if (!rows.length) return null;
  return { count: rows.length, latest: rows[rows.length - 1] };
}

function main() {
  const root = resolveRoot();
  const statePath = path.join(root, '.agents', 'workflow-state.json');
  if (!fs.existsSync(statePath)) {
    emitEmpty();
    return;
  }
  const s = JSON.parse(fs.readFileSync(statePath, 'utf8').replace(/^\uFEFF/, ''));
  if (!s || s.version !== 2) {
    emitEmpty();
    return;
  }

  const steps = s.steps || {};
  const gates = s.gates || {};
  const stepOrder = ['app-define', 'app-architect', 'app-design', 'app-plan'];
  let next = null;
  if (s.track === 'quick') {
    next = 'app-execute (task mode)';
  } else {
    for (const k of stepOrder) {
      const e = steps[k];
      const eff = !e ? 'pending'
        : (k === 'app-design' && s.has_ui === false) ? 'skipped'
        : e.status;
      if (!['done', 'skipped'].includes(eff)) {
        next = k;
        break;
      }
    }
    if (!next) next = `app-execute (active_milestone=${s.active_milestone || 'none'})`;
  }

  const lines = [
    `[app-skills] project=${s.project_name || path.basename(root)} track=${s.track} archetype=${s.app_archetype} ui=${s.has_ui} addon=${s.design_addon}`,
    `steps: define=${steps['app-define']?.status || 'pending'} architect=${steps['app-architect']?.status || 'pending'} design=${steps['app-design']?.status || 'pending'} plan=${steps['app-plan']?.status || 'pending'}`,
    `gates: scope=${Boolean(gates.scope)} arch_design=${Boolean(gates.architecture_design)} plan=${Boolean(gates.plan)} active_milestone=${s.active_milestone || 'none'}`,
    `next: ${next}`,
  ];
  const dec = readDecisionsSummary(root);
  if (dec) lines.push(`decisions: ${dec.count} logged (latest: ${dec.latest})`);
  const summary = lines.slice(0, 6).join('\n');

  if (harness === 'antigravity') {
    process.stdout.write(JSON.stringify({
      injectSteps: [{ systemMessage: { systemMessage: summary } }],
    }) + '\n');
  } else if (harness === 'claude') {
    process.stdout.write(JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'SessionStart',
        additionalContext: summary,
      },
    }) + '\n');
  } else {
    process.stdout.write(summary + '\n');
  }
}

try {
  main();
} catch {
  emitEmpty();
  process.exit(0);
}
