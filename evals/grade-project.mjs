#!/usr/bin/env node
/**
 * grade-project.mjs — Layer 3 structural & artifact project grader for app-skills scenarios.
 *
 * Usage:
 *   node evals/grade-project.mjs --scenario=web-mvp|mobile-mvp|brownfield-feature|pantry-quick --project=<dir> [--run-tests] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const APPCTL_PATH = path.resolve(__dirname, '..', 'skills', 'app-workflow', 'scripts', 'appctl.mjs');

function parseArgs(argv) {
  const args = { scenario: 'web-mvp', project: process.cwd(), runTests: false, json: false };
  for (const a of argv) {
    if (a.startsWith('--scenario=')) args.scenario = a.slice(11);
    else if (a.startsWith('--project=')) args.project = path.resolve(a.slice(10));
    else if (a === '--run-tests') args.runTests = true;
    else if (a === '--json') args.json = true;
    else if (a === '--help' || a === '-h') {
      console.log('Usage: node evals/grade-project.mjs --scenario=web-mvp|mobile-mvp|brownfield-feature|pantry-quick --project=<dir> [--run-tests] [--json]');
      process.exit(0);
    }
  }
  return args;
}

function fileExists(project, rel) {
  return fs.existsSync(path.join(project, rel));
}

function hasAnyFile(project, relDir, matcher) {
  const full = path.join(project, relDir);
  if (!fs.existsSync(full) || !fs.statSync(full).isDirectory()) return false;
  return fs.readdirSync(full).some((f) => matcher.test(f));
}

function hasPackageDep(project, depName) {
  const pkgPath = path.join(project, 'package.json');
  if (!fs.existsSync(pkgPath)) return false;
  try {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    const all = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
    return Boolean(all[depName]);
  } catch {
    return false;
  }
}

function checkAppctl(project) {
  if (!fileExists(project, '.agents/workflow-state.json')) {
    return { id: 'appctl-check-all', status: 'skip', detail: 'No .agents/workflow-state.json in project' };
  }
  const res = spawnSync(process.execPath, [APPCTL_PATH, 'check', 'all'], {
    cwd: project,
    encoding: 'utf8',
  });
  return {
    id: 'appctl-check-all',
    status: res.status === 0 ? 'pass' : 'fail',
    detail: res.status === 0 ? 'appctl check all passed' : (res.stderr || res.stdout || '').trim().split(/\r?\n/).slice(0, 3).join(' | '),
  };
}

function checkScenario(scenario, project) {
  const checks = [];

  if (scenario === 'web-mvp') {
    for (const f of ['docs/PRD.md', 'docs/SPEC.md', 'docs/ARCHITECTURE.md', 'DESIGN.md', '.github/workflows/ci.yml']) {
      checks.push({
        id: `file-${f}`,
        status: fileExists(project, f) ? 'pass' : 'fail',
        detail: fileExists(project, f) ? `Present: ${f}` : `Missing: ${f}`,
      });
    }
    const hasPw =
      hasPackageDep(project, '@playwright/test') ||
      hasPackageDep(project, 'playwright') ||
      hasPackageDep(project, '@axe-core/playwright') ||
      hasAnyFile(project, 'e2e', /\.(spec|test)\.(ts|js|mjs)$/) ||
      hasAnyFile(project, 'tests', /e2e.*\.(spec|test)\.(ts|js|mjs)$/i);
    checks.push({
      id: 'web-e2e',
      status: hasPw ? 'pass' : 'fail',
      detail: hasPw ? 'Playwright / axe E2E present' : 'Missing Playwright or axe E2E dependency/spec',
    });
  } else if (scenario === 'mobile-mvp') {
    for (const f of ['docs/PRD.md', 'docs/SPEC.md', 'docs/ARCHITECTURE.md', 'DESIGN.md', '.github/workflows/ci.yml']) {
      checks.push({
        id: `file-${f}`,
        status: fileExists(project, f) ? 'pass' : 'fail',
        detail: fileExists(project, f) ? `Present: ${f}` : `Missing: ${f}`,
      });
    }
    const hasMaestro = hasAnyFile(project, '.maestro', /\.ya?ml$/i);
    checks.push({
      id: 'mobile-e2e',
      status: hasMaestro ? 'pass' : 'fail',
      detail: hasMaestro ? 'Maestro E2E flow present in .maestro/' : 'Missing .maestro/*.yaml E2E flows',
    });
  } else if (scenario === 'brownfield-feature') {
    const hasChange = hasAnyFile(project, 'docs/changes', /\.md$/i);
    checks.push({
      id: 'change-brief',
      status: hasChange ? 'pass' : 'fail',
      detail: hasChange ? 'Change brief present in docs/changes/' : 'Missing docs/changes/*.md brief',
    });
    checks.push({
      id: 'file-README.md',
      status: fileExists(project, 'README.md') ? 'pass' : 'fail',
      detail: fileExists(project, 'README.md') ? 'Present: README.md' : 'Missing: README.md',
    });
    const hasTests = hasAnyFile(project, 'tests', /\.(test|spec)\.(mjs|js|ts)$/i);
    checks.push({
      id: 'tests-dir',
      status: hasTests ? 'pass' : 'fail',
      detail: hasTests ? 'Test file(s) present in tests/' : 'Missing test files in tests/',
    });
  } else if (scenario === 'pantry-quick') {
    const test = spawnSync(process.execPath, ['--input-type=module', '-e', [
      "import assert from 'node:assert/strict';",
      "import { createPantryStore } from './src/store.mjs';",
      "const store = createPantryStore();",
      "for (const name of ['Item 10', 'Item 2', 'Item 1', 'Apple']) store.addItem('owner', { name });",
      "store.addItem('other', { name: 'Item 3' });",
      "assert.deepEqual(store.listByUser('owner').map(item => item.name), ['Apple', 'Item 1', 'Item 2', 'Item 10']);",
    ].join('\n')], { cwd: project, encoding: 'utf8', timeout: 30000 });
    checks.push({ id: 'numbered-name-order', status: test.status === 0 ? 'pass' : 'fail', detail: 'Natural ascending order with unchanged alphabetical order and owner filtering' });
  } else {
    throw new Error(`Unknown scenario: ${scenario}`);
  }

  return checks;
}

function runProjectTests(project) {
  const executable = process.platform === 'win32' ? ['cmd.exe', '/d', '/c', 'npm.cmd', 'test'] : ['npm', 'test'];
  const res = spawnSync(executable[0], executable.slice(1), { cwd: project, encoding: 'utf8', timeout: 120000 });
  return {
    id: 'run-tests',
    status: res.status === 0 ? 'pass' : 'fail',
    detail: res.status === 0 ? 'npm test passed' : res.error?.message || `npm test exited with ${res.status}`,
  };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const checks = [
    checkAppctl(args.project),
    ...checkScenario(args.scenario, args.project),
  ];
  if (args.runTests) checks.push(runProjectTests(args.project));

  const failed = checks.filter((c) => c.status === 'fail');
  const passed = checks.filter((c) => c.status === 'pass');
  const report = {
    scenario: args.scenario,
    project: args.project,
    passed: failed.length === 0,
    score: `${passed.length}/${passed.length + failed.length}`,
    checks,
  };

  if (args.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`# Project Scorecard: ${args.scenario}`);
    console.log(`Score: **${report.score}** (${report.passed ? 'PASS' : 'FAIL'})\n`);
    console.log('| Check | Status | Detail |');
    console.log('|---|---|---|');
    for (const c of checks) {
      console.log(`| \`${c.id}\` | ${c.status.toUpperCase()} | ${c.detail} |`);
    }
  }

  if (failed.length > 0) process.exit(1);
}

main();
