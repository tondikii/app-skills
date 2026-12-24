#!/usr/bin/env node
/**
 * init-brownfield-fixture.mjs — Copies bench/fixtures/pantry-base/ to --out=<dir>,
 * initializes a git repo on branch `main`, commits, tags `bench-base`, and verifies tests pass.
 *
 * Usage:
 *   node bench/init-brownfield-fixture.mjs --out=/tmp/pantry-bench
 */

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FIXTURE_DIR = path.join(__dirname, 'fixtures', 'pantry-base');

function parseArgs(argv) {
  let out = '';
  for (const a of argv) {
    if (a.startsWith('--out=')) out = path.resolve(a.slice(6));
    else if (a === '--help' || a === '-h') {
      console.log('Usage: node bench/init-brownfield-fixture.mjs --out=<dir>');
      process.exit(0);
    }
  }
  if (!out) {
    console.error('Error: --out=<dir> is required');
    process.exit(1);
  }
  return { out };
}

function run(cmd, args, cwd) {
  const res = spawnSync(cmd, args, { cwd, encoding: 'utf8' });
  if (res.status !== 0) {
    throw new Error(`${cmd} ${args.join(' ')} failed (${res.status}): ${res.stderr || res.stdout}`);
  }
  return res;
}

function main() {
  const { out } = parseArgs(process.argv.slice(2));
  if (fs.existsSync(out) && fs.readdirSync(out).length > 0) {
    console.error(`Error: target directory is not empty: ${out}`);
    process.exit(1);
  }

  fs.mkdirSync(out, { recursive: true });
  fs.cpSync(FIXTURE_DIR, out, { recursive: true });

  run('git', ['init', '-b', 'main'], out);
  run('git', ['config', 'user.name', 'bench-bot'], out);
  run('git', ['config', 'user.email', 'bench-bot@example.com'], out);
  run('git', ['add', '.'], out);
  run('git', ['commit', '-m', 'chore: initial pantry-base fixture'], out);
  run('git', ['tag', 'bench-base'], out);

  // Verify green baseline test suite
  run(process.execPath, ['--test', 'tests/'], out);

  console.log(`Initialized brownfield fixture at ${out} (branch: main, tag: bench-base, tests: PASS).`);
}

main();
