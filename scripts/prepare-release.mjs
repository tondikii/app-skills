#!/usr/bin/env node
/**
 * prepare-release.mjs — Release gate check and CHANGELOG note extractor for app-skills.
 *
 * Usage:
 *   node scripts/prepare-release.mjs --check
 *   node scripts/prepare-release.mjs --extract-notes [--version=2.0.0]
 */

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const args = { check: false, extractNotes: false, version: '' };
  for (const a of argv) {
    if (a === '--check') args.check = true;
    else if (a === '--extract-notes') args.extractNotes = true;
    else if (a.startsWith('--version=')) args.version = a.slice(10);
    else if (a === '--help' || a === '-h') {
      console.log('Usage: node scripts/prepare-release.mjs --check | --extract-notes [--version=X.Y.Z]');
      process.exit(0);
    }
  }
  return args;
}

function readPkgVersion() {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  return pkg.version;
}

function runStep(label, cmd, cmdArgs) {
  console.log(`\n--> ${label}`);
  const res = spawnSync(cmd, cmdArgs, { cwd: ROOT, stdio: 'inherit' });
  if (res.status !== 0) {
    console.error(`FAIL: ${label} (exit ${res.status})`);
    process.exit(res.status || 1);
  }
}

function runCheck() {
  const version = readPkgVersion();
  console.log(`=== prepare-release check (v${version}) ===`);

  runStep('sync-shared --check', process.execPath, ['scripts/sync-shared.mjs', '--check']);
  runStep('validate-skills', process.execPath, ['scripts/validate-skills.mjs']);
  runStep('unit tests', process.execPath, ['--test', 'tests/']);
  runStep('offline trigger evals', process.execPath, ['evals/eval-triggers.mjs', '--mode=offline']);

  // Verify no unresolved TBD/TODO placeholders in UPSTREAM_PINS.md
  const pinsPath = path.join(ROOT, 'docs', 'UPSTREAM_PINS.md');
  if (fs.existsSync(pinsPath)) {
    const pins = fs.readFileSync(pinsPath, 'utf8');
    if (/\b(TODO|TBD|FIXME)\b/.test(pins)) {
      console.error('FAIL: docs/UPSTREAM_PINS.md contains unresolved TODO/TBD/FIXME placeholder.');
      process.exit(1);
    }
    console.log('\n--> UPSTREAM_PINS.md placeholder check: PASS');
  }

  // Verify CHANGELOG.md top version matches package.json
  const notes = extractNotes(version);
  if (!notes) {
    console.error(`FAIL: CHANGELOG.md missing section for version ${version}`);
    process.exit(1);
  }
  console.log(`--> CHANGELOG.md section for ${version}: PASS`);
  console.log(`\nREADY: app-skills v${version} passed all release checks.`);
}

function extractNotes(version) {
  const changelog = fs.readFileSync(path.join(ROOT, 'CHANGELOG.md'), 'utf8').replace(/\r\n/g, '\n');
  const escaped = version.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`^##\\s+${escaped}(?:\\s|$)[^\\n]*\\n([\\s\\S]*?)(?=^##\\s+|(?![\\s\\S]))`, 'm');
  const m = changelog.match(re);
  return m ? m[1].trim() : '';
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.check) {
    runCheck();
  } else if (args.extractNotes) {
    const version = args.version || readPkgVersion();
    const notes = extractNotes(version);
    if (!notes) {
      console.error(`No CHANGELOG.md entry found for version ${version}`);
      process.exit(1);
    }
    console.log(`## v${version}\n\n${notes}`);
  } else {
    console.error('Specify --check or --extract-notes');
    process.exit(1);
  }
}

main();
