import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const hookScript = path.resolve(here, '..', 'skills', 'app-workflow', 'scripts', 'session-start.mjs');
const installer = path.resolve(here, '..', 'skills', 'app-plan', 'scripts', 'install-project-kit.mjs');

function makeProject(state) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hook-'));
  if (state !== undefined) {
    fs.mkdirSync(path.join(dir, '.agents'), { recursive: true });
    fs.writeFileSync(
      path.join(dir, '.agents', 'workflow-state.json'),
      typeof state === 'string' ? state : JSON.stringify(state),
    );
  }
  return dir;
}

const VALID_STATE = {
  version: 2,
  project_name: 'pantry',
  track: 'full',
  app_archetype: 'fullstack-web',
  has_ui: true,
  has_backend: true,
  steps: {
    'app-define': { status: 'done', artifacts: [] },
    'app-architect': { status: 'done', artifacts: [] },
    'app-prepare': { status: 'done', artifacts: [] },
    'app-design': { status: 'in_progress', artifacts: [] },
    'app-plan': { status: 'pending', artifacts: [] },
  },
  gates: { scope: true, architecture_design: false, plan: false },
  active_milestone: null,
};

test('session-start emits strict protojson for antigravity', () => {
  const dir = makeProject(VALID_STATE);
  fs.writeFileSync(path.join(dir, '.agents', 'decisions.md'), '# Decisions\n\n| Date | What | Why | Risk |\n|---|---|---|---|\n| 2026-12-25 | Use SQLite | Local | Scale |\n');
  const r = spawnSync(process.execPath, [hookScript, '--harness=antigravity', `--root=${dir}`], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const out = JSON.parse(r.stdout);
  assert.deepEqual(Object.keys(out), ['injectSteps']);
  const msg = out.injectSteps[0].systemMessage.systemMessage;
  assert.match(msg, /\[app-skills\] project=pantry/);
  assert.match(msg, /next: app-design/);
  assert.match(msg, /decisions: 1 logged \(latest: Use SQLite\)/);
  assert.ok(msg.split('\n').length <= 6);
});

test('session-start emits claude SessionStart hookSpecificOutput', () => {
  const dir = makeProject(VALID_STATE);
  const r = spawnSync(process.execPath, [hookScript, '--harness=claude', `--root=${dir}`], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const out = JSON.parse(r.stdout);
  assert.equal(out.hookSpecificOutput.hookEventName, 'SessionStart');
  assert.match(out.hookSpecificOutput.additionalContext, /project=pantry/);
});

test('session-start resolves cwd from stdin JSON payload', () => {
  const dir = makeProject(VALID_STATE);
  const r = spawnSync(process.execPath, [hookScript, '--harness=plain'], {
    encoding: 'utf8',
    input: JSON.stringify({ cwd: dir }),
  });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /project=pantry/);
});

test('session-start fails open on missing or malformed state', () => {
  const missing = makeProject();
  const r1 = spawnSync(process.execPath, [hookScript, '--harness=antigravity', `--root=${missing}`], { encoding: 'utf8' });
  assert.equal(r1.status, 0);
  assert.equal(r1.stdout.trim(), '{}');

  const broken = makeProject('{not json');
  const r2 = spawnSync(process.execPath, [hookScript, '--harness=claude', `--root=${broken}`], { encoding: 'utf8' });
  assert.equal(r2.status, 0);
  assert.equal(r2.stdout.trim(), '{}');

  const r3 = spawnSync(process.execPath, [hookScript, '--harness=plain', `--root=${broken}`], { encoding: 'utf8' });
  assert.equal(r3.status, 0);
  assert.equal(r3.stdout, '');
});

test('install-project-kit --print-hooks prints valid snippets with zero side effects', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-hooks-'));
  const r = spawnSync(process.execPath, [installer, `--target=${dir}`, '--harness=all', '--print-hooks'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  // Zero files created in target directory
  assert.deepEqual(fs.readdirSync(dir), []);

  // Verify copy instructions and all harness sections are present
  assert.match(r.stdout, /appctl\.mjs -> \.agents\/bin\/appctl\.mjs/);
  assert.match(r.stdout, /session-start\.mjs -> \.agents\/bin\/session-start\.mjs/);
  assert.match(r.stdout, /## Codex \(AGENTS\.md\)/);

  // Antigravity JSON snippet is valid and points at session-start.mjs
  const agyMatch = r.stdout.match(/## Antigravity \(\.agents\/hooks\.json\)\n([\s\S]*?)\n\n## Claude Code/);
  assert.ok(agyMatch, 'missing Antigravity JSON snippet');
  const agy = JSON.parse(agyMatch[1]);
  assert.equal(agy['app-skills-session'].SessionStart[0].command, 'node ./bin/session-start.mjs --harness=antigravity');

  // Claude Code JSON snippet is valid and contains the SessionStart hook command
  const claudeMatch = r.stdout.match(/## Claude Code \(\.claude\/settings\.json\)\n([\s\S]*?)\n\n## OpenCode/);
  assert.ok(claudeMatch, 'missing Claude Code JSON snippet');
  const claude = JSON.parse(claudeMatch[1]);
  assert.equal(claude.hooks.SessionStart[0].hooks[0].command, 'node .agents/bin/session-start.mjs --harness=claude');

  // OpenCode plugin snippet is present
  assert.match(r.stdout, /export const AppSkillsSessionPlugin/);
});

test('install-project-kit rejects mutually exclusive --check and --print-hooks flags', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-mutex-'));
  const r = spawnSync(process.execPath, [installer, `--target=${dir}`, '--check', '--print-hooks'], { encoding: 'utf8' });
  assert.equal(r.status, 2);
});

test('session-start resolves workspacePaths and .agents cwd fallback', () => {
  const dir = makeProject(VALID_STATE);
  const r1 = spawnSync(process.execPath, [hookScript, '--harness=plain'], {
    encoding: 'utf8',
    input: JSON.stringify({ workspacePaths: [dir] }),
  });
  assert.equal(r1.status, 0, r1.stderr);
  assert.match(r1.stdout, /project=pantry/);

  const r2 = spawnSync(process.execPath, [hookScript, '--harness=plain'], {
    cwd: path.join(dir, '.agents'),
    encoding: 'utf8',
  });
  assert.equal(r2.status, 0, r2.stderr);
  assert.match(r2.stdout, /project=pantry/);
});
