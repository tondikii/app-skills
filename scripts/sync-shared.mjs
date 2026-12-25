#!/usr/bin/env node
// Copies shared/*.md into references/_shared-<name>.md of every skill and addon.
// Usage: node scripts/sync-shared.mjs [--check]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const norm = (s) => s.replace(/\r\n/g, '\n');

const sharedDir = path.join(root, 'shared');
const shared = fs.existsSync(sharedDir)
  ? fs.readdirSync(sharedDir).filter((f) => f.endsWith('.md'))
  : [];

const targets = [];
for (const group of ['skills', 'addons']) {
  const dir = path.join(root, group);
  if (!fs.existsSync(dir)) continue;
  for (const name of fs.readdirSync(dir)) {
    const skillDir = path.join(dir, name);
    if (fs.existsSync(path.join(skillDir, 'SKILL.md'))) targets.push(skillDir);
  }
}

const problems = [];
for (const skillDir of targets) {
  for (const file of shared) {
    const src = norm(fs.readFileSync(path.join(sharedDir, file), 'utf8'));
    const dest = path.join(skillDir, 'references', `_shared-${file}`);
    const rawCurrent = fs.existsSync(dest) ? fs.readFileSync(dest, 'utf8') : null;
    if (rawCurrent === src) continue;
    if (check) {
      const reason = rawCurrent !== null && norm(rawCurrent) === src ? 'crlf-drift' : 'drift';
      problems.push(`${reason}: ${path.relative(root, dest)}`);
    } else {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, src, 'utf8');
      console.log(`synced ${path.relative(root, dest)}`);
    }
  }
}

if (check) {
  if (problems.length) {
    problems.forEach((p) => console.error(p));
    console.error('Run: node scripts/sync-shared.mjs');
    process.exit(1);
  }
  console.log('shared files in sync');
}
