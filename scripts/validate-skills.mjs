#!/usr/bin/env node
// Validates skills/, addons/, docs/, scripts/, manifests, anchors, EOL, SDO, and byte budgets.
// Exit 1 with one line per problem.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { measureBudgets } from './measure-budgets.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MAX_SKILL_LINES = 400;
const LEAK = /\b(ask_question|AskUserQuestion|request_user_input|default_mode_request_user_input|invoke_subagent|update_steps|TodoWrite|update_plan|todowrite|view_image)\b/;
const UNPINNED_LATEST = /@latest\b/i;
const NPX_YES_RE = /\bnpx\s+(?:--yes|-y)\s+((?:@[a-z0-9._-]+\/)?[a-z0-9._-]+)(?:@([a-z0-9._-]+))?(?=[\s`'")\]}]|$)/gi;
const EOL_EXT_RE = /\.(md|mjs|json|ya?ml|csv)$/i;
const SKIP_DIRS = new Set(['.git', 'node_modules', '.superpowers']);

function hasUnpinnedNpx(text) {
  NPX_YES_RE.lastIndex = 0;
  let m;
  while ((m = NPX_YES_RE.exec(text)) !== null) {
    if (!m[2] || !/^\d/.test(m[2])) return true;
  }
  return false;
}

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
  if (!fs.existsSync(dir)) return files;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) files.push(...walk(p));
    else files.push(p);
  }
  return files;
}

// Compute GitHub Flavored Markdown heading slugs (including -1, -2 duplicate suffixes).
const anchorCache = new Map();
function gfmSlug(heading) {
  return heading
    .replace(/<[^>]+>/g, '')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_~]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s/g, '-');
}

function getAnchors(file) {
  const abs = path.resolve(file);
  if (anchorCache.has(abs)) return anchorCache.get(abs);
  const text = fs.readFileSync(abs, 'utf8').replace(/\r\n/g, '\n');
  const slugs = new Set();
  const counts = new Map();
  let inFence = false;
  for (const line of text.split('\n')) {
    if (/^```/.test(line.trim())) { inFence = !inFence; continue; }
    if (inFence) continue;
    const m = line.match(/^#{1,6}\s+(.+?)(?:\s+#+)?\s*$/);
    if (!m) continue;
    const base = gfmSlug(m[1]);
    if (!base) continue;
    const n = counts.get(base) || 0;
    counts.set(base, n + 1);
    slugs.add(n === 0 ? base : `${base}-${n}`);
  }
  anchorCache.set(abs, slugs);
  return slugs;
}

function checkLinks(file) {
  const text = fs
    .readFileSync(file, 'utf8')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`\n]+`/g, '');
  for (const m of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    const rawTarget = m[1];
    if (/^(https?:|mailto:|data:)/.test(rawTarget)) continue;
    if (rawTarget.includes('\\')) {
      bad(`${rel(file)}: backslash in link target "${rawTarget}"`);
      continue;
    }
    const hashIdx = rawTarget.indexOf('#');
    let filePart = hashIdx >= 0 ? rawTarget.slice(0, hashIdx) : rawTarget;
    let anchor = hashIdx >= 0 ? rawTarget.slice(hashIdx + 1) : '';
    try { filePart = decodeURIComponent(filePart); } catch { /* keep raw */ }
    try { anchor = decodeURIComponent(anchor); } catch { /* keep raw */ }

    const resolved = filePart ? path.resolve(path.dirname(file), filePart) : path.resolve(file);
    if (!fs.existsSync(resolved)) {
      bad(`${rel(file)}: broken link ${rawTarget}`);
      continue;
    }
    if (anchor && resolved.endsWith('.md')) {
      const anchors = getAnchors(resolved);
      const want = anchor.toLowerCase();
      if (!anchors.has(want)) {
        bad(`${rel(file)}: broken anchor "${rawTarget}" (missing #${want})`);
      }
    }
  }
}

function checkSdo(skillFile, expectedName, fm, { requireUseWhen }) {
  if (!fm) { bad(`${rel(skillFile)}: missing frontmatter`); return; }
  if (!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(expectedName) || expectedName.includes('--') || expectedName.length > 64) {
    bad(`${rel(skillFile)}: invalid skill name "${expectedName}"`);
  }
  if (fm.name !== expectedName) bad(`${rel(skillFile)}: name "${fm.name}" != folder "${expectedName}"`);
  const desc = (fm.description || '').trim();
  if (!desc) { bad(`${rel(skillFile)}: missing description`); return; }
  const words = desc.split(/\s+/).filter(Boolean).length;
  if (requireUseWhen) {
    if (!desc.startsWith('Use when ')) bad(`${rel(skillFile)}: description must start with "Use when "`);
    if (words < 12 || words > 35) bad(`${rel(skillFile)}: description has ${words} words (need 12-35)`);
    if (desc.length > 300) bad(`${rel(skillFile)}: description has ${desc.length} chars (max 300)`);
    if (/\b(I|you|your)\b/i.test(desc)) bad(`${rel(skillFile)}: description must be third-person (found I/you/your)`);
  } else {
    if (words < 12 || words > 35) bad(`${rel(skillFile)}: description has ${words} words (need 12-35)`);
  }
}

function checkProjectKit(gates) {
  const kitSkills = path.join(root, 'skills', 'app-plan', 'assets', 'project-kit', 'skills');
  if (fs.existsSync(kitSkills)) {
    for (const name of fs.readdirSync(kitSkills)) {
      const f = path.join(kitSkills, name, 'SKILL.md');
      if (!fs.existsSync(f)) { bad(`${rel(path.join(kitSkills, name))}: missing SKILL.md`); continue; }
      const fm = frontmatter(fs.readFileSync(f, 'utf8'));
      if (gates.require_sdo_use_when) {
        checkSdo(f, name, fm, { requireUseWhen: true });
      } else {
        if (!fm) { bad(`${rel(f)}: missing frontmatter`); continue; }
        if (fm.name !== name) bad(`${rel(f)}: name "${fm.name}" != folder "${name}"`);
        if (!fm.description) bad(`${rel(f)}: missing description`);
      }
      checkLinks(f);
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
  for (const dirName of ['scripts', 'skills', 'addons', 'tests', 'evals', 'bench']) {
    const d = path.join(root, dirName);
    if (!fs.existsSync(d)) continue;
    for (const f of walk(d)) {
      if (!f.endsWith('.mjs')) continue;
      const r = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' });
      if (r.status !== 0) bad(`${rel(f)}: syntax error: ${(r.stderr || r.stdout).trim().split('\n')[0]}`);
    }
  }
}

function checkEolAndDocLinks() {
  for (const f of walk(root)) {
    if (!EOL_EXT_RE.test(f)) continue;
    const raw = fs.readFileSync(f, 'utf8');
    if (raw.includes('\r\n')) bad(`${rel(f)}: contains CRLF line endings (expected LF)`);
  }
  const docTargets = ['README.md', 'CHANGELOG.md'];
  for (const t of docTargets) {
    const f = path.join(root, t);
    if (fs.existsSync(f)) checkLinks(f);
  }
  for (const d of ['docs', 'evals', 'bench', 'examples']) {
    for (const f of walk(path.join(root, d))) {
      if (f.endsWith('.md')) checkLinks(f);
    }
  }
}

function checkManifests() {
  const pkgPath = path.join(root, 'package.json');
  const pluginPath = path.join(root, '.claude-plugin', 'plugin.json');
  const marketPath = path.join(root, '.claude-plugin', 'marketplace.json');
  const changelogPath = path.join(root, 'CHANGELOG.md');

  let pkgVersion = null;
  if (!fs.existsSync(pkgPath)) {
    bad('package.json: missing');
  } else {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      pkgVersion = pkg.version;
      if (!pkgVersion) bad('package.json: missing version');
    } catch (e) {
      bad(`package.json: invalid JSON (${e.message})`);
    }
  }

  if (fs.existsSync(pluginPath)) {
    try {
      const plugin = JSON.parse(fs.readFileSync(pluginPath, 'utf8'));
      if (pkgVersion && plugin.version !== pkgVersion) {
        bad(`.claude-plugin/plugin.json: version "${plugin.version}" != package.json "${pkgVersion}"`);
      }
    } catch (e) {
      bad(`.claude-plugin/plugin.json: invalid JSON (${e.message})`);
    }
  } else {
    bad('.claude-plugin/plugin.json: missing');
  }

  if (fs.existsSync(marketPath)) {
    try {
      const market = JSON.parse(fs.readFileSync(marketPath, 'utf8'));
      if (!Array.isArray(market.plugins) || market.plugins.length === 0) {
        bad('.claude-plugin/marketplace.json: missing plugins array');
      } else {
        for (const p of market.plugins) {
          if (pkgVersion && p.version !== pkgVersion) {
            bad(`.claude-plugin/marketplace.json: plugin "${p.name}" version "${p.version}" != package.json "${pkgVersion}"`);
          }
          if (!p.source || !fs.existsSync(path.resolve(root, p.source))) {
            bad(`.claude-plugin/marketplace.json: plugin "${p.name}" source does not exist: ${p.source}`);
          }
        }
      }
    } catch (e) {
      bad(`.claude-plugin/marketplace.json: invalid JSON (${e.message})`);
    }
  } else {
    bad('.claude-plugin/marketplace.json: missing');
  }

  if (fs.existsSync(changelogPath) && pkgVersion) {
    const chText = fs.readFileSync(changelogPath, 'utf8');
    const m = chText.match(/^##\s+([^\s—-]+)/m);
    if (!m) bad('CHANGELOG.md: missing top version heading (## X.Y.Z)');
    else if (m[1] !== pkgVersion) bad(`CHANGELOG.md: top version "${m[1]}" != package.json "${pkgVersion}"`);
  }
}

const budgetReport = measureBudgets(root);
const gates = budgetReport.budgets?.gates || {};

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
    checkSdo(skillFile, name, fm, { requireUseWhen: Boolean(gates.require_sdo_use_when) });
    const lines = text.split(/\r?\n/).length;
    if (lines > MAX_SKILL_LINES) bad(`${rel(skillFile)}: ${lines} lines (max ${MAX_SKILL_LINES})`);
    for (const f of walk(skillDir)) {
      if (!f.endsWith('.md')) continue;
      checkLinks(f);
      const mdText = fs.readFileSync(f, 'utf8');
      if (UNPINNED_LATEST.test(mdText)) bad(`${rel(f)}: unpinned package install (@latest)`);
      if (hasUnpinnedNpx(mdText)) bad(`${rel(f)}: unpinned package install (npx --yes without @semver)`);
      if (gates.require_ref_toc && f.includes(`${path.sep}references${path.sep}`) && !path.basename(f).startsWith('_shared-')) {
        const lineCount = mdText.split('\n').length;
        const maxNoToc = gates.max_ref_lines_without_toc || 100;
        if (lineCount > maxNoToc) {
          const head = mdText.split('\n').slice(0, 30).join('\n');
          if (!/^##\s+Contents\b/m.test(head)) {
            bad(`${rel(f)}: ${lineCount} lines (> ${maxNoToc}) missing "## Contents" TOC in first 30 lines`);
          }
        }
      }
      if (path.basename(f).startsWith('_shared-')) continue;
      if (LEAK.test(mdText)) bad(`${rel(f)}: harness-specific tool name outside shared adapters`);
    }
  }
}

if (!fs.existsSync(path.join(root, 'shared'))) bad('shared/: directory missing');
checkProjectKit(gates);
checkScripts();
checkEolAndDocLinks();
checkManifests();

// Guard against reintroducing contradictory interview and bootstrap instructions.
for (const name of ['app-define', 'app-architect', 'app-design']) {
  const file = path.join(root, 'skills', name, 'SKILL.md');
  const text = fs.readFileSync(file, 'utf8');
  const hasNewLink = text.includes('state-schema.md#direct-invocation');
  const hasLegacy = text.includes('appctl.mjs bootstrap') && text.includes('check state');
  if (!hasNewLink && !hasLegacy) bad(`skills/${name}: missing direct invocation state setup link or bootstrap`);
  if (/quota:|<=\s*\d+\s*(?:total here|questions)|draft both docs in the same turn/i.test(text)) bad(`skills/${name}: obsolete interview constraint`);
}

const protocol = fs.readFileSync(path.join(root, 'shared', 'interaction-protocol.md'), 'utf8');
if (!/one decision per question/i.test(protocol) || !/stop all work/i.test(protocol)) bad('shared protocol: missing question or waiting rule');

const sync = spawnSync(process.execPath, [path.join(root, 'scripts', 'sync-shared.mjs'), '--check'], { encoding: 'utf8' });
if (sync.status !== 0) (sync.stderr || sync.stdout).trim().split('\n').forEach((l) => bad(l));

for (const v of budgetReport.violations) bad(v);

if (problems.length) {
  problems.forEach((p) => console.error(p));
  process.exit(1);
}
console.log('skills valid');
