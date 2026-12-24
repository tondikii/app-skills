#!/usr/bin/env node
// Validates skills/ and addons/. Exit 1 with one line per problem.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MAX_SKILL_LINES = 400;
const LEAK = /\b(ask_question|AskUserQuestion|request_user_input|default_mode_request_user_input|invoke_subagent|update_steps|TodoWrite|update_plan|todowrite|view_image)\b/;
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
  const text = fs
    .readFileSync(file, 'utf8')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`\n]+`/g, '');
  for (const m of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    let target = m[1];
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    target = target.split('#')[0];
    if (!target) continue;
    try { target = decodeURIComponent(target); } catch { /* keep raw */ }
    if (!fs.existsSync(path.resolve(path.dirname(file), target))) bad(`${rel(file)}: broken link ${m[1]}`);
  }
}

function checkProjectKit() {
  const kitSkills = path.join(root, 'skills', 'app-plan', 'assets', 'project-kit', 'skills');
  if (fs.existsSync(kitSkills)) {
    for (const name of fs.readdirSync(kitSkills)) {
      const f = path.join(kitSkills, name, 'SKILL.md');
      if (!fs.existsSync(f)) { bad(`${rel(path.join(kitSkills, name))}: missing SKILL.md`); continue; }
      const fm = frontmatter(fs.readFileSync(f, 'utf8'));
      if (!fm) { bad(`${rel(f)}: missing frontmatter`); continue; }
      if (fm.name !== name) bad(`${rel(f)}: name "${fm.name}" != folder "${name}"`);
      if (!fm.description) bad(`${rel(f)}: missing description`);
    }
  }
  const kitAgents = path.join(root, 'skills', 'app-plan', 'assets', 'project-kit', 'subagents');
  if (fs.existsSync(kitAgents)) {
    for (const file of fs.readdirSync(kitAgents).filter((x) => x.endsWith('.md'))) {
      const f = path.join(kitAgents, file);
      const fm = frontmatter(fs.readFileSync(f, 'utf8'));
      const stem = path.basename(file, '.md');
      if (!fm) { bad(`${rel(f)}: missing frontmatter`); continue; }
      if (fm.name !== stem) bad(`${rel(f)}: name "${fm.name}" != "${stem}"`);
      if (!fm.description) bad(`${rel(f)}: missing description`);
      if (!['read-only', 'read-write'].includes(fm.mode)) bad(`${rel(f)}: mode must be read-only|read-write (got "${fm.mode}")`);
    }
  }
}

function checkScripts() {
  for (const dirName of ['scripts', 'skills', 'addons', 'tests']) {
    const d = path.join(root, dirName);
    if (!fs.existsSync(d)) continue;
    for (const f of walk(d)) {
      if (!f.endsWith('.mjs')) continue;
      const r = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' });
      if (r.status !== 0) bad(`${rel(f)}: syntax error: ${(r.stderr || r.stdout).trim().split('\n')[0]}`);
    }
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

if (!fs.existsSync(path.join(root, 'shared'))) bad('shared/: directory missing');
checkProjectKit();
checkScripts();

const sync = spawnSync(process.execPath, [path.join(root, 'scripts', 'sync-shared.mjs'), '--check'], { encoding: 'utf8' });
if (sync.status !== 0) (sync.stderr || sync.stdout).trim().split('\n').forEach((l) => bad(l));

if (problems.length) {
  problems.forEach((p) => console.error(p));
  process.exit(1);
}
console.log('skills valid');
