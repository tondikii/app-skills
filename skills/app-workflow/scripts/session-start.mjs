#!/usr/bin/env node
// Optional, read-only, fail-open SessionStart hook for app-skills v2.
// Zero dependencies. Node >= 18.
// Usage: node .agents/bin/session-start.mjs [--harness=antigravity|claude|plain] [--root=<dir>]
import fs from 'node:fs';
import path from 'node:path';
import { inspectWorkspace } from './appctl.mjs';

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
          const candidate = path.resolve(payload.cwd);
          if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) return candidate;
        }
        if (payload && Array.isArray(payload.workspacePaths) && typeof payload.workspacePaths[0] === 'string' && payload.workspacePaths[0].trim()) {
          const candidate = path.resolve(payload.workspacePaths[0]);
          if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) return candidate;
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

function main() {
  const root = resolveRoot();
  const statePath = path.join(root, '.agents', 'workflow-state.json');
  if (!fs.existsSync(statePath)) {
    emitEmpty();
    return;
  }
  const info = inspectWorkspace(root);
  const s = info.workflow;
  if (!s || !s.exists || s.valid === false) {
    emitEmpty();
    return;
  }
  const gitHint = info.git?.is_repo ? ` git=${info.git.branch || 'detached'}${info.git.clean ? '(clean)' : '(dirty)'}` : '';
  const prepHint = info.prepare?.status ? ` prep=${info.prepare.status}` : '';
  const lines = [
    `[app-skills] project=${s.project_name || path.basename(root)} track=${s.track} archetype=${s.app_archetype} ui=${s.has_ui}${gitHint}${prepHint}`,
    `next: ${s.next}`,
    `read: ${s.read.join('; ')}`,
    ...(s.mismatches || []).map(message => `MISMATCH: ${message}`),
  ];
  if (s.gate) lines.push(`gate: ${s.gate}`);
  if (s.decisions?.count) lines.push(`decisions: ${s.decisions.count} logged (latest: ${s.decisions.latest})`);
  const summary = lines.join('\n');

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
