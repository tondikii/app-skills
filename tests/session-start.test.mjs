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

test('install-project-kit --with-hooks merges safely and --remove-hooks preserves user hooks', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-hooks-'));
  fs.mkdirSync(path.join(dir, '.agents'), { recursive: true });
  fs.mkdirSync(path.join(dir, '.claude'), { recursive: true });
  fs.writeFileSync(path.join(dir, '.agents', 'hooks.json'), JSON.stringify({
    'user-hook': {
      SessionStart: [{ type: 'command', command: 'echo user-agy-hook' }],
    },
  }, null, 2));
  fs.writeFileSync(path.join(dir, '.claude', 'settings.json'), JSON.stringify({
    permissions: { allow: [] },
    hooks: {
      SessionStart: [{ matcher: 'startup', hooks: [{ type: 'command', command: 'echo user-claude-hook' }] }],
    },
  }, null, 2));

  const add = spawnSync(process.execPath, [installer, `--target=${dir}`, '--harness=all', '--with-hooks'], { encoding: 'utf8' });
  assert.equal(add.status, 0, add.stderr);
  assert.ok(fs.existsSync(path.join(dir, '.agents', 'bin', 'session-start.mjs')));
  const stateFile = path.join(dir, '.agents', 'workflow-state.json');
  const installedState = structuredClone(VALID_STATE);
  installedState.steps['app-architect'].artifacts = ['docs/ARCHITECTURE.md'];
  fs.writeFileSync(stateFile, JSON.stringify(installedState));
  const bin = path.join(dir, '.agents', 'bin');
  const appctl = spawnSync(process.execPath, [path.join(bin, 'appctl.mjs'), 'status', '--json'], { cwd: dir, encoding: 'utf8' });
  assert.equal(appctl.status, 0, appctl.stderr);
  const status = JSON.parse(appctl.stdout);
  const hook = spawnSync(process.execPath, [path.join(bin, 'session-start.mjs'), '--harness=plain'], { cwd: dir, encoding: 'utf8' });
  assert.ok(hook.stdout.includes(`next: ${status.next}`));
  assert.ok(hook.stdout.includes(`read: ${status.read.join('; ')}`));
  for (const mismatch of status.mismatches) assert.ok(hook.stdout.includes(`MISMATCH: ${mismatch}`));
  assert.ok(fs.existsSync(path.join(dir, '.opencode', 'plugins', 'app-skills-session.mjs')));

  const agy = JSON.parse(fs.readFileSync(path.join(dir, '.agents', 'hooks.json'), 'utf8'));
  assert.deepEqual(Object.keys(agy).sort(), ['app-skills-session', 'user-hook']);
  assert.equal(agy['app-skills-session'].SessionStart.length, 1);
  assert.equal(agy['user-hook'].SessionStart[0].command, 'echo user-agy-hook');

  const claude = JSON.parse(fs.readFileSync(path.join(dir, '.claude', 'settings.json'), 'utf8'));
  assert.deepEqual(claude.permissions, { allow: [] });
  assert.equal(claude.hooks.SessionStart.length, 2);

  const rem = spawnSync(process.execPath, [installer, `--target=${dir}`, '--harness=all', '--remove-hooks'], { encoding: 'utf8' });
  assert.equal(rem.status, 0, rem.stderr);
  assert.ok(!fs.existsSync(path.join(dir, '.agents', 'bin', 'session-start.mjs')));
  assert.ok(!fs.existsSync(path.join(dir, '.opencode', 'plugins', 'app-skills-session.mjs')));

  const agyAfter = JSON.parse(fs.readFileSync(path.join(dir, '.agents', 'hooks.json'), 'utf8'));
  assert.deepEqual(Object.keys(agyAfter), ['user-hook']);
  assert.equal(agyAfter['user-hook'].SessionStart[0].command, 'echo user-agy-hook');

  const claudeAfter = JSON.parse(fs.readFileSync(path.join(dir, '.claude', 'settings.json'), 'utf8'));
  assert.equal(claudeAfter.hooks.SessionStart.length, 1);
  assert.equal(claudeAfter.hooks.SessionStart[0].hooks[0].command, 'echo user-claude-hook');
});

test('hook installation and removal preserve unrelated commands in shared groups', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-hook-preserve-'));
  const settings = path.join(dir, '.claude', 'settings.json');
  fs.mkdirSync(path.dirname(settings), { recursive: true });
  const managed = { type: 'command', command: 'node .agents/bin/session-start.mjs --harness=claude' };
  const user = { type: 'command', command: 'node custom/session-start.mjs' };
  fs.writeFileSync(settings, JSON.stringify({ hooks: { SessionStart: [{ matcher: 'startup', hooks: [managed, user] }] } }));
  const run = (...args) => spawnSync(process.execPath, [installer, `--target=${dir}`, ...args], { encoding: 'utf8' });
  const add = run('--harness=claude', '--with-hooks');
  assert.equal(add.status, 0, add.stderr);
  let groups = JSON.parse(fs.readFileSync(settings, 'utf8')).hooks.SessionStart;
  assert.deepEqual(groups[0], { matcher: 'startup', hooks: [user] });
  assert.equal(groups.length, 2);
  const remove = run('--remove-hooks');
  assert.equal(remove.status, 0, remove.stderr);
  groups = JSON.parse(fs.readFileSync(settings, 'utf8')).hooks.SessionStart;
  assert.deepEqual(groups, [{ matcher: 'startup', hooks: [user] }]);
});

test('install-project-kit rejects mutually exclusive hook flags', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-mutex-'));
  const r1 = spawnSync(process.execPath, [installer, `--target=${dir}`, '--with-hooks', '--remove-hooks'], { encoding: 'utf8' });
  assert.equal(r1.status, 2);
  const r2 = spawnSync(process.execPath, [installer, `--target=${dir}`, '--check', '--remove-hooks'], { encoding: 'utf8' });
  assert.equal(r2.status, 2);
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
