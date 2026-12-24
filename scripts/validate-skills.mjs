#!/usr/bin/env node
// Validates skills/ and addons/. Exit 1 with one line per problem.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MAX_SKILL_LINES = 400;
const LEAK = /\b(ask_question|AskUserQuestion|request_user_input|invoke_subagent|update_steps|TodoWrite|update_plan|todowrite|view_image)\b/;
const problems = [];
const bad = (m) => problems.push(m);
const rel = (p) => path.relative(root, p).replace(/\\/g, '/');

function frontmatter(text) {
  const m = text.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return null;
  const out = {};
  const lines = m[1].split('\n');
  for (let i = 0; i < lines.length; i++) {
    const kv = lines[i].match(/^([A-Za-z_-]+):\s*(.*)$/);
    if (!kv) continue;
    let v = kv[2].trim();
    if (v === '>' || v === '|' || v === '>-' || v === '|-') {
      const parts = [];
      while (i + 1 < lines.length && /^\s+/.test(lines[i + 1])) parts.push(lines[++i].trim());
      v = parts.join(' ');
    }
    out[kv[1]] = v.replace(/^["']|["']$/g, '');
  }
  return out;
}

function walk(dir) {
  const files = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) files.push(...walk(p));
    else files.push(p);
  }
  return files;
}

function checkLinks(file) {
  const text = fs.readFileSync(file, 'utf8').replace(/```[\s\S]*?```/g, '');
  for (const m of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    let target = m[1];
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    target = target.split('#')[0];
    if (!target) continue;
    if (!fs.existsSync(path.resolve(path.dirname(file), target))) bad(`${rel(file)}: broken link ${m[1]}`);
  }
}

for (const group of ['skills', 'addons']) {
  const dir = path.join(root, group);
  if (!fs.existsSync(dir)) continue;
  for (const name of fs.readdirSync(dir)) {
    const skillDir = path.join(dir, name);
    if (!fs.statSync(skillDir).isDirectory()) continue;
    const skillFile = path.join(skillDir, 'SKILL.md');
    if (!fs.existsSync(skillFile)) { bad(`${rel(skillDir)}: missing SKILL.md`); continue; }
    const text = fs.readFileSync(skillFile, 'utf8');
    const fm = frontmatter(text);
    if (!fm) { bad(`${rel(skillFile)}: missing frontmatter`); continue; }
    if (fm.name !== name) bad(`${rel(skillFile)}: name "${fm.name}" != folder "${name}"`);
    const words = (fm.description || '').split(/\s+/).filter(Boolean).length;
    if (words < 15 || words > 30) bad(`${rel(skillFile)}: description has ${words} words (need 15-30)`);
    const lines = text.split(/\r?\n/).length;
    if (lines > MAX_SKILL_LINES) bad(`${rel(skillFile)}: ${lines} lines (max ${MAX_SKILL_LINES})`);
    for (const f of walk(skillDir)) {
      if (!f.endsWith('.md')) continue;
      checkLinks(f);
      if (path.basename(f).startsWith('_shared-')) continue;
      if (LEAK.test(fs.readFileSync(f, 'utf8'))) bad(`${rel(f)}: harness-specific tool name outside shared adapters`);
    }
  }
}

const sync = spawnSync(process.execPath, [path.join(root, 'scripts', 'sync-shared.mjs'), '--check'], { encoding: 'utf8' });
if (sync.status !== 0) (sync.stderr || sync.stdout).trim().split('\n').forEach((l) => bad(l));

if (problems.length) {
  problems.forEach((p) => console.error(p));
  process.exit(1);
}
console.log('skills valid');
