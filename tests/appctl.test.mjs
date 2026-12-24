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
  assert.equal(s.steps['app-plan'].status, 'in_progress');
  assert.equal(s.gates.scope, true);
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
  assert.match(r.out, /next: app-plan/);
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
  fs.writeFileSync(path.join(dir, 'docs', 'changes', '001-list.md'), 'FR-010 shopping list\n');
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
