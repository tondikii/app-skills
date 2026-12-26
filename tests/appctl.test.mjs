import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const appctl = path.resolve(here, '..', 'skills', 'app-workflow', 'scripts', 'appctl.mjs');

function sandbox(fixture) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'appctl-'));
  if (fixture) fs.cpSync(path.join(here, 'fixtures', fixture), dir, { recursive: true });
  return dir;
}
function run(dir, ...args) {
  const r = spawnSync(process.execPath, [appctl, `--root=${dir}`, ...args], { encoding: 'utf8' });
  return { code: r.status, out: r.stdout, err: r.stderr };
}

test('migrate v1 -> v2 maps steps, gates, addon, and moves DESIGN.md', () => {
  const dir = sandbox('v1-project');
  const r = run(dir, 'migrate');
  assert.equal(r.code, 0, r.err);
  const s = JSON.parse(fs.readFileSync(path.join(dir, '.agents', 'workflow-state.json'), 'utf8'));
  assert.equal(s.version, 2);
  assert.equal(s.migrated_from, 1);
  assert.equal(s.design_addon, 'figcraft');
  assert.equal(s.steps['app-define'].status, 'done');
  assert.equal(s.steps['app-architect'].status, 'done');
  assert.equal(s.steps['app-prepare'].status, 'in_progress');
  assert.equal(s.steps['app-plan'].status, 'pending');
  assert.equal(s.gates.scope, true);
  assert.equal(s.gates.architecture_design, false);
  assert.equal(s.gates.plan, false);
  assert.ok(fs.existsSync(path.join(dir, 'DESIGN.md')));
  assert.ok(!fs.existsSync(path.join(dir, 'docs', 'DESIGN.md')));
  assert.ok(fs.existsSync(path.join(dir, '.agents', 'workflow-state.json.v1.bak')));
  assert.equal(run(dir, 'check', 'state').code, 0);
});

test('status reports next step after migration', () => {
  const dir = sandbox('v1-project');
  run(dir, 'migrate');
  const r = run(dir, 'status');
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /next: app-prepare/);
});

test('check state rejects invalid file', () => {
  const dir = sandbox('v1-project');
  const r = run(dir, 'check', 'state');
  assert.notEqual(r.code, 0);
  assert.match(r.err, /version must be 2/);
});

test('check ids passes when every id is covered', () => {
  const r = run(sandbox('ids-ok'), 'check', 'ids');
  assert.equal(r.code, 0, r.err);
});

test('check ids reports uncovered and undefined ids', () => {
  const r = run(sandbox('ids-gap'), 'check', 'ids');
  assert.notEqual(r.code, 0);
  assert.match(r.err, /FR-002 defined but not covered/);
  assert.match(r.err, /FR-009 referenced .* not defined/);
});

test('check agents passes for valid AGENTS.md', () => {
  const r = run(sandbox('agents-ok'), 'check', 'agents');
  assert.equal(r.code, 0, r.err);
});

test('check agents flags missing path and TODO', () => {
  const r = run(sandbox('agents-bad'), 'check', 'agents');
  assert.notEqual(r.code, 0);
  assert.match(r.err, /path not found: docs\/MISSING\.md/);
  assert.match(r.err, /TODO/);
});

const GOOD_README = [
  '# App', '## Overview', 'x', '## Features', 'x', '## Tech stack', 'x', '## Prerequisites', 'x',
  '## Setup', 'x', '## Run', 'x', '## Test', 'x', '## Project structure', 'x', '## Documentation', 'x',
  '## Troubleshooting', 'x',
].join('\n');

test('check readme passes for complete README', () => {
  const dir = sandbox();
  fs.writeFileSync(path.join(dir, 'README.md'), GOOD_README);
  assert.equal(run(dir, 'check', 'readme').code, 0);
});

test('check readme flags missing sections and placeholders', () => {
  const dir = sandbox();
  fs.writeFileSync(path.join(dir, 'README.md'), '# App\n## Overview\nTODO write this\n');
  const r = run(dir, 'check', 'readme');
  assert.notEqual(r.code, 0);
  assert.match(r.err, /missing section "troubleshooting"/);
  assert.match(r.err, /placeholder on line 3/);
});

test('decide appends a row and creates the file', () => {
  const dir = sandbox();
  const r = run(dir, 'decide', 'Use SQLite', 'Local-only app', 'Migration cost');
  assert.equal(r.code, 0, r.err);
  const text = fs.readFileSync(path.join(dir, '.agents', 'decisions.md'), 'utf8');
  assert.match(text, /\| Use SQLite \| Local-only app \| Migration cost \|/);
});

test('status flags empty docs/design/screens/ directory when app-design is done', () => {
  const dir = sandbox();
  fs.mkdirSync(path.join(dir, '.agents'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'docs', 'design', 'screens'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'DESIGN.md'), '# Design\n');
  fs.writeFileSync(path.join(dir, '.agents', 'workflow-state.json'), JSON.stringify({
    version: 2,
    project_name: 'empty-screens',
    track: 'full',
    app_archetype: 'fullstack-web',
    has_ui: true,
    has_backend: true,
    design_addon: 'none',
    steps: {
      'app-define': { status: 'done', artifacts: ['docs/PRD.md', 'docs/SPEC.md'] },
      'app-architect': { status: 'done', artifacts: ['docs/ARCHITECTURE.md', 'docs/FLOWS.md'] },
      'app-prepare': { status: 'skipped', artifacts: ['.agents/skills-manifest.json', '.agents/subagents/ROSTER.md'] },
      'app-design': { status: 'done', artifacts: ['DESIGN.md', 'docs/design/screens/'] },
      'app-plan': { status: 'pending', artifacts: ['docs/tasks/INDEX.md', 'AGENTS.md', 'README.md'] },
    },
    gates: { scope: true, architecture_design: true, plan: false },
    active_milestone: null,
    migrated_from: null,
  }));
  const r = run(dir, 'status');
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /MISMATCH: app-design is done but missing or empty: .*docs\/design\/screens\//);
});

test('check agents ignores gitignored .env literal', () => {
  const dir = sandbox();
  fs.writeFileSync(path.join(dir, 'AGENTS.md'), '# Agents\n- Never commit `.env`.\n');
  const r = run(dir, 'check', 'agents');
  assert.equal(r.code, 0, r.err);
});

test('migrate detects app-figcraft-design done and warns when both DESIGN.md exist', () => {
  const dir = sandbox('v1-project');
  const statePath = path.join(dir, '.agents', 'workflow-state.json');
  const old = JSON.parse(fs.readFileSync(statePath, 'utf8'));
  old.has_figcraft = false;
  old.steps['app-figcraft-design'].status = 'done';
  fs.writeFileSync(statePath, JSON.stringify(old));
  fs.writeFileSync(path.join(dir, 'DESIGN.md'), '# Root Design\n');
  const r = run(dir, 'migrate');
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /WARNING: both docs\/DESIGN\.md and root DESIGN\.md exist/);
  const s = JSON.parse(fs.readFileSync(statePath, 'utf8'));
  assert.equal(s.design_addon, 'figcraft');
});

test('feature track uses docs/changes/ in status and check ids', () => {
  const dir = sandbox();
  fs.mkdirSync(path.join(dir, '.agents'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'docs', 'changes'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'docs', 'tasks'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'docs', 'changes', '001-list.md'), 'New UI?: no\nFR-010 shopping list\n');
  fs.writeFileSync(path.join(dir, 'docs', 'SPEC.md'), 'FR-001 existing\n');
  fs.writeFileSync(path.join(dir, 'docs', 'tasks', 'M2.md'), 'Covers FR-001 and FR-010.\n');
  fs.writeFileSync(path.join(dir, '.agents', 'workflow-state.json'), JSON.stringify({
    version: 2,
    project_name: 'pantry',
    track: 'feature',
    app_archetype: 'fullstack-web',
    has_ui: true,
    has_backend: true,
    design_addon: 'none',
    steps: {
      'app-define': { status: 'done', artifacts: ['docs/PRD.md', 'docs/SPEC.md'] },
      'app-architect': { status: 'skipped', artifacts: ['docs/ARCHITECTURE.md', 'docs/FLOWS.md'] },
      'app-prepare': { status: 'skipped', artifacts: ['.agents/skills-manifest.json', '.agents/subagents/ROSTER.md'] },
      'app-design': { status: 'skipped', artifacts: ['DESIGN.md', 'docs/design/screens/'] },
      'app-plan': { status: 'pending', artifacts: ['docs/tasks/INDEX.md', 'AGENTS.md', 'README.md'] },
    },
    gates: { scope: false, architecture_design: false, plan: false },
    active_milestone: null,
    migrated_from: null,
  }));
  const st = run(dir, 'status');
  assert.equal(st.code, 0, st.err);
  assert.doesNotMatch(st.out, /MISMATCH/);
  assert.match(st.out, /docs\/changes\//);
  assert.equal(run(dir, 'check', 'ids').code, 0);
});

function baseV2State(overrides = {}) {
  return {
    version: 2,
    project_name: 'demo',
    track: 'full',
    app_archetype: 'fullstack-web',
    has_ui: true,
    has_backend: true,
    design_addon: 'none',
    steps: {
      'app-define': { status: 'done', artifacts: ['docs/PRD.md', 'docs/SPEC.md'] },
      'app-architect': { status: 'done', artifacts: ['docs/ARCHITECTURE.md', 'docs/FLOWS.md'] },
      'app-prepare': { status: 'done', artifacts: ['.agents/skills-manifest.json', '.agents/subagents/ROSTER.md'] },
      'app-design': { status: 'done', artifacts: ['DESIGN.md', 'docs/design/screens/'] },
      'app-plan': { status: 'done', artifacts: ['docs/tasks/INDEX.md', 'AGENTS.md', 'README.md'] },
    },
    gates: { scope: true, architecture_design: true, plan: true },
    active_milestone: null,
    migrated_from: null,
    ...overrides,
  };
}

test('check state catches gate-vs-step and active_milestone inconsistencies', () => {
  const dir = sandbox();
  fs.mkdirSync(path.join(dir, '.agents'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'docs', 'tasks'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'docs', 'tasks', 'M1-init.md'), '# M1\n');
  const bad = baseV2State({
    has_ui: true,
    active_milestone: 'M9',
    steps: {
      'app-define': { status: 'pending', artifacts: ['docs/PRD.md', 'docs/SPEC.md'] },
      'app-architect': { status: 'pending', artifacts: ['docs/ARCHITECTURE.md', 'docs/FLOWS.md'] },
      'app-prepare': { status: 'pending', artifacts: ['.agents/skills-manifest.json', '.agents/subagents/ROSTER.md'] },
      'app-design': { status: 'pending', artifacts: ['DESIGN.md', 'docs/design/screens/'] },
      'app-plan': { status: 'pending', artifacts: ['docs/tasks/INDEX.md', 'AGENTS.md', 'README.md'] },
    },
  });
  fs.writeFileSync(path.join(dir, '.agents', 'workflow-state.json'), JSON.stringify(bad));
  const r = run(dir, 'check', 'state');
  assert.notEqual(r.code, 0);
  assert.match(r.err, /gates\.scope is true while steps\.app-define is pending/);
  assert.match(r.err, /gates\.architecture_design is true while steps\.app-architect is pending/);
  assert.match(r.err, /gates\.architecture_design is true while steps\.app-prepare is pending/);
  assert.match(r.err, /has_ui=true and steps\.app-design is pending/);
  assert.match(r.err, /gates\.plan is true while steps\.app-prepare is pending/);
  assert.match(r.err, /gates\.plan is true while steps\.app-plan is pending/);
  assert.match(r.err, /active_milestone "M9" has no matching file/);

  // has_ui=false does not require app-design for architecture_design gate
  const noUi = baseV2State({
    has_ui: false,
    active_milestone: 'M1',
    steps: {
      ...baseV2State().steps,
      'app-design': { status: 'pending', artifacts: [] },
    },
  });
  fs.writeFileSync(path.join(dir, '.agents', 'workflow-state.json'), JSON.stringify(noUi));
  assert.equal(run(dir, 'check', 'state').code, 0);
});

test('check ids validates INDEX.md links and ADR-* references', () => {
  const dir = sandbox();
  fs.mkdirSync(path.join(dir, 'docs', 'tasks'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'docs', 'SPEC.md'), 'FR-001 login\n');
  fs.writeFileSync(path.join(dir, 'docs', 'ARCHITECTURE.md'), '## ADR-001\nUse Postgres.\n');
  fs.writeFileSync(path.join(dir, 'docs', 'tasks', 'INDEX.md'), '- [M1](./M1-core.md)\n- [Missing](./M2-missing.md)\n');
  fs.writeFileSync(path.join(dir, 'docs', 'tasks', 'M1-core.md'), 'Covers FR-001 per ADR-001 and ADR-099.\n');

  const bad = run(dir, 'check', 'ids');
  assert.notEqual(bad.code, 0);
  assert.match(bad.err, /INDEX\.md broken link \.\/M2-missing\.md/);
  assert.match(bad.err, /ADR-099 referenced in docs\/tasks but not defined in docs\/ARCHITECTURE\.md/);

  fs.writeFileSync(path.join(dir, 'docs', 'tasks', 'INDEX.md'), '- [M1](./M1-core.md)\n');
  fs.writeFileSync(path.join(dir, 'docs', 'ARCHITECTURE.md'), '## ADR-001\n## ADR-099\n');
  assert.equal(run(dir, 'check', 'ids').code, 0);
});

test('check lock validates .agents/skills-lock.json schema', () => {
  const dir = sandbox();
  fs.mkdirSync(path.join(dir, '.agents'), { recursive: true });
  const goodLock = {
    version: 1,
    skills: {
      'example-skill': {
        repo: 'owner/example-skill',
        commit: 'a'.repeat(40),
        sha256: 'b'.repeat(64),
        license: 'MIT',
        audited_at: '2026-12-25T00:00:00.000Z',
      },
    },
  };
  fs.writeFileSync(path.join(dir, '.agents', 'skills-lock.json'), JSON.stringify(goodLock, null, 2));
  assert.equal(run(dir, 'check', 'lock').code, 0);

  const badLock = {
    version: 1,
    skills: {
      bad: { repo: 'not-a-repo', commit: 'main', sha256: 'short', license: '', audited_at: 'not-a-date' },
    },
  };
  fs.writeFileSync(path.join(dir, '.agents', 'skills-lock.json'), JSON.stringify(badLock, null, 2));
  const r = run(dir, 'check', 'lock');
  assert.notEqual(r.code, 0);
  assert.match(r.err, /repo must be owner\/repo/);
  assert.match(r.err, /40-hex commit SHA/);
  assert.match(r.err, /64-hex SHA-256/);
});

test('check all aggregates failures and passes when clean', () => {
  const dir = sandbox();
  fs.mkdirSync(path.join(dir, '.agents'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'docs', 'tasks'), { recursive: true });
  fs.writeFileSync(path.join(dir, '.agents', 'workflow-state.json'), JSON.stringify(baseV2State({ active_milestone: 'M1' })));
  fs.writeFileSync(path.join(dir, 'docs', 'SPEC.md'), 'FR-001\n');
  fs.writeFileSync(path.join(dir, 'docs', 'tasks', 'M1.md'), 'FR-001\n');
  fs.writeFileSync(path.join(dir, 'AGENTS.md'), '# Agents\nSee `README.md`.\n');
  fs.writeFileSync(path.join(dir, 'README.md'), GOOD_README);
  fs.writeFileSync(path.join(dir, '.agents', 'skills-lock.json'), JSON.stringify({ version: 1, skills: {} }));
  const ok = run(dir, 'check', 'all');
  assert.equal(ok.code, 0, ok.err);
  assert.match(ok.out, /all ok \(state, ids, agents, readme, lock, links\)/);

  // Break multiple checks at once
  fs.writeFileSync(path.join(dir, 'AGENTS.md'), '# Agents\nTODO fix\n');
  fs.writeFileSync(path.join(dir, 'README.md'), '# Broken\n');
  fs.writeFileSync(path.join(dir, 'docs', 'tasks', 'M1.md'), 'FR-999\n');
  const bad = run(dir, 'check', 'all');
  assert.notEqual(bad.code, 0);
  assert.match(bad.err, /ids:/);
  assert.match(bad.err, /agents:/);
  assert.match(bad.err, /readme:/);
});

test('decisions subcommand and status --json include decision summary', () => {
  const dir = sandbox();
  fs.mkdirSync(path.join(dir, '.agents'), { recursive: true });
  fs.writeFileSync(path.join(dir, '.agents', 'workflow-state.json'), JSON.stringify(baseV2State()));
  run(dir, 'decide', 'Use SQLite', 'Simple local app', 'Scaling later');
  run(dir, 'decide', 'Use Node test', 'Zero deps', 'Less ecosystem');

  const d1 = run(dir, 'decisions', '--limit=1');
  assert.equal(d1.code, 0, d1.err);
  assert.doesNotMatch(d1.out, /Use SQLite/);
  assert.match(d1.out, /Use Node test/);

  const st = run(dir, 'status');
  assert.equal(st.code, 0, st.err);
  assert.match(st.out, /decisions: 2 logged \(latest: Use Node test\)/);

  const j = run(dir, 'status', '--json');
  assert.equal(j.code, 0, j.err);
  const parsed = JSON.parse(j.out);
  assert.equal(parsed.version, 2);
  assert.equal(parsed.decisions.count, 2);
  assert.equal(parsed.decisions.latest, 'Use Node test');
});

 test('bootstrap preserves approvals, validates resume, and refuses unknown versions', () => {
  const dir = sandbox();
  assert.equal(run(dir, 'bootstrap').code, 0);
  const file = path.join(dir, '.agents', 'workflow-state.json');
  const state = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.equal(state.steps['app-define'].status, 'pending');
  assert.deepEqual(state.gates, { scope: false, architecture_design: false, plan: false });
  fs.writeFileSync(file, JSON.stringify({ version: 2, gates: { scope: true, architecture_design: false, plan: false } }));
  assert.notEqual(run(dir, 'status').code, 0);
  assert.equal(run(dir, 'bootstrap').code, 0);
  const repaired = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.equal(repaired.gates.scope, true);
  assert.equal(run(dir, 'status').code, 0);
  fs.writeFileSync(file, JSON.stringify({ version: 3 }));
  assert.notEqual(run(dir, 'migrate').code, 0);
  assert.notEqual(run(dir, 'bootstrap').code, 0);
  assert.deepEqual(JSON.parse(fs.readFileSync(file, 'utf8')), { version: 3 });
  fs.writeFileSync(file, '{broken');
  assert.notEqual(run(dir, 'migrate').code, 0);
  assert.equal(fs.readFileSync(file, 'utf8'), '{broken');
});

test('full track requires its three approvals even when drafts were marked done', () => {
  const dir = sandbox();
  fs.mkdirSync(path.join(dir, '.agents'));
  const file = path.join(dir, '.agents/workflow-state.json');
  const state = baseV2State({ gates: { scope: false, architecture_design: false, plan: false } });
  for (const step of Object.values(state.steps)) step.artifacts = [];
  const route = () => {
    fs.writeFileSync(file, JSON.stringify(state));
    return JSON.parse(run(dir, 'status', '--json').out);
  };
  assert.equal(route().next, 'app-define');
  state.gates.scope = true;
  state.steps['app-prepare'].status = 'pending';
  assert.equal(route().next, 'app-prepare');
  assert.equal(route().gate, null);
  state.has_ui = false;
  assert.equal(route().next, 'app-prepare');
  state.has_ui = true;
  state.steps['app-prepare'].status = 'done';
  assert.equal(route().gate, 'architecture_design');
  assert.equal(route().next, 'app-design');
  state.has_ui = false;
  assert.equal(route().gate, 'architecture_design');
  assert.match(route().next, /architecture only/);
  assert.ok(route().read.every(file => !file.includes('DESIGN.md')));
  state.gates.architecture_design = true;
  assert.equal(route().next, 'app-plan');
  assert.equal(route().gate, 'plan');
});

test('quick status bypasses state and feature routing and coverage use the active brief', () => {
  const dir = sandbox();
  assert.equal(JSON.parse(run(dir, 'status', '--json', '--track=quick').out).next, 'app-execute (task mode)');
  const write = (file, value) => {
    const target = path.join(dir, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, value);
  };
  const state = baseV2State({ track: 'feature', active_milestone: 'M2', gates: { scope: false, architecture_design: false, plan: false } });
  state.steps['app-design'].status = 'skipped';
  write('docs/changes/001-old.md', '- **New UI?**: no\nFR-020 old');
  write('docs/changes/002-new.md', '- **New UI?**: yes\nFR-031 new');
  write('docs/SPEC.md', 'FR-001 existing\nFR-002 out of scope');
  write('docs/tasks/M2-filter.md', 'FR-001 FR-031');
  const route = () => {
    write('.agents/workflow-state.json', JSON.stringify(state));
    return JSON.parse(run(dir, 'status', '--json').out);
  };
  assert.equal(route().next, 'select active change');
  write('docs/tasks/M2-filter.md', '[Brief](../changes/002-new.md)\nFR-001 FR-031');
  state.steps['app-prepare'].status = 'pending';
  assert.equal(route().next, 'app-prepare');
  assert.ok(route().read.includes('docs/changes/002-new.md'));
  state.steps['app-prepare'].status = 'skipped';
  assert.equal(route().next, 'app-design');
  assert.ok(route().read.includes('docs/changes/002-new.md'));
  assert.equal(run(dir, 'check', 'ids').code, 0);
  state.active_change = 'docs/changes/001-old.md';
  assert.equal(route().next, 'app-plan');
  assert.match(run(dir, 'check', 'ids').err, /FR-031 referenced .* not defined/);
  state.active_change = '../external.md';
  write('.agents/workflow-state.json', JSON.stringify(state));
  assert.notEqual(run(dir, 'check', 'state').code, 0);
});

test('milestone resumes at Exit Gate only for the verified clean snapshot', () => {
  const dir = sandbox();
  const git = (...args) => {
    const result = spawnSync('git', args, { cwd: dir, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  };
  git('init', '-q');
  fs.mkdirSync(path.join(dir, '.agents'));
  fs.mkdirSync(path.join(dir, 'docs/tasks'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'docs/tasks/M1.md'), '# Milestone');
  const state = baseV2State({ active_milestone: 'M1' });
  for (const step of Object.values(state.steps)) step.artifacts = [];
  fs.writeFileSync(path.join(dir, '.agents/workflow-state.json'), JSON.stringify(state));
  git('add', '.');
  git('-c', 'user.name=Workflow Test', '-c', 'user.email=workflow@example.invalid', 'commit', '-qm', 'fixture');
  const commit = git('rev-parse', 'HEAD');
  const route = () => JSON.parse(run(dir, 'status', '--json').out);
  assert.equal(run(dir, 'mark-verified', commit).code, 0);
  assert.equal(route().gate, 'exit');
  fs.appendFileSync(path.join(dir, 'docs/tasks/M1.md'), '\nchanged');
  assert.equal(route().gate, null);
  assert.equal(run(dir, 'mark-verified', commit).code, 1);
  git('add', '.');
  git('-c', 'user.name=Workflow Test', '-c', 'user.email=workflow@example.invalid', 'commit', '-qm', 'second');
  assert.equal(route().gate, null);
});

test('inspect, transition, next-ids, check links, and check brief work atomically', () => {
  const dir = sandbox();
  fs.mkdirSync(path.join(dir, '.agents'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'docs', 'changes'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: 'demo', scripts: { test: 'node --test' } }));
  fs.writeFileSync(path.join(dir, 'docs', 'SPEC.md'), '# Spec\n## Requirements\n- FR-005\n- BR-002\n');
  fs.writeFileSync(path.join(dir, 'docs', 'ARCHITECTURE.md'), '# Arch\n## Stack\nADR-003\n');
  fs.writeFileSync(path.join(dir, 'docs', 'changes', '004-export.md'), '# Export\n- New UI?: no\n\n## Delta\nFR-006\n\n## Non-goals\nNone\n\n## Acceptance\nWorks\n');

  const boot = run(dir, 'bootstrap', '--track=feature');
  assert.equal(boot.code, 0, boot.err);

  const insp = run(dir, 'inspect', '--json');
  assert.equal(insp.code, 0, insp.err);
  const info = JSON.parse(insp.out);
  assert.equal(info.workflow.exists, true);
  assert.equal(info.manifests.package_manager, 'npm');
  assert.deepEqual(info.manifests.scripts, ['test']);
  assert.deepEqual(info.docs['docs/SPEC.md'], ['Requirements']);
  assert.ok(info.prepare.inputs_fingerprint);

  const ids = run(dir, 'next-ids', '--json');
  assert.equal(ids.code, 0, ids.err);
  const next = JSON.parse(ids.out);
  assert.equal(next.FR, 'FR-07');
  assert.equal(next.BR, 'BR-03');
  assert.equal(next.ADR, 'ADR-04');
  assert.equal(next.CHANGE, '005');

  // Invalid transition: gate=scope=true while app-define is pending must fail without modifying state
  const badTr = run(dir, 'transition', '--gate=scope=true');
  assert.notEqual(badTr.code, 0);
  assert.match(badTr.err, /gates\.scope is true while steps\.app-define is pending/);

  const goodTr = run(dir, 'transition', '--step=app-define=done', '--gate=scope=true', '--active-change=docs/changes/004-export.md');
  assert.equal(goodTr.code, 0, goodTr.err);

  assert.equal(run(dir, 'check', 'brief').code, 0);
  fs.writeFileSync(path.join(dir, 'docs', 'bad.md'), '[bad](SPEC.md#nonexistent-heading)\n');
  const badLinks = run(dir, 'check', 'links');
  assert.notEqual(badLinks.code, 0);
  assert.match(badLinks.err, /broken anchor/);
});

test('app-prepare integrates with bootstrap repair, mismatch checks, and transition', () => {
  const dir = sandbox();
  const agentsDir = path.join(dir, '.agents');
  fs.mkdirSync(agentsDir, { recursive: true });
  const stateFile = path.join(agentsDir, 'workflow-state.json');

  // Legacy v2 state missing steps.app-prepare fails validation and is repaired by bootstrap
  const legacy = baseV2State({ gates: { scope: true, architecture_design: false, plan: false } });
  delete legacy.steps['app-prepare'];
  fs.writeFileSync(stateFile, JSON.stringify(legacy));
  const checkMissing = run(dir, 'check', 'state');
  assert.notEqual(checkMissing.code, 0);
  assert.match(checkMissing.err, /steps\.app-prepare missing/);

  assert.equal(run(dir, 'bootstrap').code, 0);
  const repaired = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
  assert.equal(repaired.steps['app-prepare'].status, 'pending');
  assert.deepEqual(repaired.steps['app-prepare'].artifacts, [
    '.agents/skills-manifest.json',
    '.agents/subagents/ROSTER.md',
  ]);
  assert.match(run(dir, 'status').out, /next: app-prepare/);

  // Feature track with gates.plan=true and existing prep artifacts backfills app-prepare=done
  const legacyFeature = baseV2State({
    track: 'feature',
    gates: { scope: false, architecture_design: false, plan: true },
  });
  delete legacyFeature.steps['app-prepare'];
  fs.writeFileSync(stateFile, JSON.stringify(legacyFeature));
  fs.mkdirSync(path.join(agentsDir, 'subagents'), { recursive: true });
  fs.writeFileSync(path.join(agentsDir, 'skills-manifest.json'), JSON.stringify({ version: 1, skills: [] }));
  fs.writeFileSync(path.join(agentsDir, 'subagents', 'ROSTER.md'), '# Roster\n');
  assert.equal(run(dir, 'bootstrap').code, 0);
  assert.equal(JSON.parse(fs.readFileSync(stateFile, 'utf8')).steps['app-prepare'].status, 'done');

  // Marking app-prepare=done without artifacts reports a mismatch
  fs.rmSync(path.join(agentsDir, 'skills-manifest.json'));
  fs.rmSync(path.join(agentsDir, 'subagents', 'ROSTER.md'));
  fs.writeFileSync(stateFile, JSON.stringify(baseV2State({
    gates: { scope: true, architecture_design: false, plan: false },
    steps: {
      ...baseV2State().steps,
      'app-design': { status: 'pending', artifacts: ['DESIGN.md', 'docs/design/screens/'] },
      'app-plan': { status: 'pending', artifacts: ['docs/tasks/INDEX.md', 'AGENTS.md', 'README.md'] },
    },
  })));
  const mm = run(dir, 'status');
  assert.match(mm.out, /MISMATCH: app-prepare is done but missing or empty: .*skills-manifest\.json, .*ROSTER\.md/);

  // Transition supports app-prepare=skipped and advances route to app-design
  const tr = run(dir, 'transition', '--step=app-prepare=skipped');
  assert.equal(tr.code, 0, tr.err);
  assert.match(tr.out, /next: app-design/);

  // inspect parses managed ROSTER.md table roles and ignores DESIGN.md in inputs_fingerprint
  fs.mkdirSync(path.join(dir, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'docs', 'ARCHITECTURE.md'), '# Architecture\n');
  fs.mkdirSync(path.join(agentsDir, 'subagents'), { recursive: true });
  fs.writeFileSync(
    path.join(agentsDir, 'subagents', 'ROSTER.md'),
    [
      '# Subagent Roster',
      '<!-- app-skills roster -->',
      '| Role | Mode | Purpose |',
      '|---|---|---|',
      '| `implementer` | `read-write` | Implements tasks |',
      '| `reviewer` | `read-only` | Reviews diffs |',
      '<!-- /app-skills roster -->',
      '',
      '## Notes',
      '- skipped-role: not needed',
      '',
    ].join('\n'),
  );
  const initialInspect = JSON.parse(run(dir, 'inspect', '--json').out);
  assert.deepEqual(initialInspect.prepare.active_roles, ['implementer', 'reviewer']);
  fs.writeFileSync(
    path.join(agentsDir, 'skills-manifest.json'),
    JSON.stringify({ version: 1, inputs_fingerprint: initialInspect.prepare.inputs_fingerprint, skills: [] }),
  );
  assert.equal(JSON.parse(run(dir, 'inspect', '--json').out).prepare.status, 'current');
  fs.writeFileSync(path.join(dir, 'DESIGN.md'), '# Design\n');
  const afterDesign = JSON.parse(run(dir, 'inspect', '--json').out);
  assert.equal(afterDesign.prepare.inputs_fingerprint, initialInspect.prepare.inputs_fingerprint);
  assert.equal(afterDesign.prepare.status, 'current');
});
