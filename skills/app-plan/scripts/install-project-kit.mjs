#!/usr/bin/env node
// Installs the ready-made project-kit into a target project and emits per-harness adapters.
// Usage: node install-project-kit.mjs --target=<dir> [--harness=auto|all|antigravity,claude,codex,opencode] [--dry-run] [--no-overwrite] [--check] [--with-hooks] [--remove-hooks]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const kitDir = path.resolve(here, '..', 'assets', 'project-kit');
const sessionStartSrc = path.resolve(here, '..', '..', 'app-workflow', 'scripts', 'session-start.mjs');

let target = process.cwd();
let harnessArg = 'auto';
const dryRun = process.argv.includes('--dry-run');
const noOverwrite = process.argv.includes('--no-overwrite');
const checkOnly = process.argv.includes('--check');
const withHooks = process.argv.includes('--with-hooks');
const removeHooks = process.argv.includes('--remove-hooks');
for (const a of process.argv.slice(2)) {
  if (a.startsWith('--target=')) target = path.resolve(a.slice(9));
  else if (a.startsWith('--harness=')) harnessArg = a.slice(10);
}

const ALL_HARNESSES = ['antigravity', 'claude', 'codex', 'opencode'];
function detectHarnesses() {
  if (harnessArg === 'all') return ALL_HARNESSES;
  if (harnessArg !== 'auto') {
    const list = harnessArg.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
    const bad = list.filter((h) => !ALL_HARNESSES.includes(h));
    if (bad.length) { console.error(`unknown harness(es): ${bad.join(', ')}`); process.exit(2); }
    return list;
  }
  const found = new Set(['antigravity']); // always writes canonical .agents/
  if (fs.existsSync(path.join(target, '.claude')) || fs.existsSync(path.join(target, 'CLAUDE.md'))) found.add('claude');
  if (fs.existsSync(path.join(target, '.codex'))) found.add('codex');
  if (fs.existsSync(path.join(target, '.opencode'))) found.add('opencode');
  return [...found];
}

function parseFrontmatter(text) {
  const m = text.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error('missing frontmatter in subagent template');
  const meta = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([A-Za-z_-]+):\s*(.*)$/);
    if (kv) meta[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, '');
  }
  return { meta, body: m[2].trim() };
}

const tomlStr = (s) => JSON.stringify(s);
const yamlStr = (s) => (/[:#[\]{}&*!|>'"%@`\n]/.test(s) ? JSON.stringify(s) : s);
const norm = (s) => s.replace(/\r\n/g, '\n');
const actions = [];
const written = [];
const skipped = [];
const drifted = [];
function write(relPath, content, { force = false } = {}) {
  actions.push(relPath);
  const full = path.join(target, relPath);
  if (checkOnly) {
    if (!fs.existsSync(full) || norm(fs.readFileSync(full, 'utf8')) !== norm(content)) {
      drifted.push(relPath);
    }
    return;
  }
  if (noOverwrite && !force && fs.existsSync(full)) {
    skipped.push(relPath);
    return;
  }
  written.push(relPath);
  if (dryRun) return;
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
}
function removeFile(relPath, removed) {
  const full = path.join(target, relPath);
  if (!fs.existsSync(full)) return;
  removed.push(relPath);
  if (!dryRun) fs.unlinkSync(full);
}
function readJsonSafe(relPath) {
  const full = path.join(target, relPath);
  if (!fs.existsSync(full)) return {};
  return JSON.parse(fs.readFileSync(full, 'utf8').replace(/^\uFEFF/, ''));
}
function copyDir(src, relDest) {
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name);
    const r = path.posix.join(relDest.replace(/\\/g, '/'), e.name);
    if (e.isDirectory()) copyDir(s, r);
    else write(r, fs.readFileSync(s, 'utf8'));
  }
}

const OPENCODE_PLUGIN = `// Managed by app-skills install-project-kit.mjs --with-hooks
import { spawnSync } from 'node:child_process';
import path from 'node:path';

export const AppSkillsSessionPlugin = async ({ directory }) => {
  const cache = new Map();
  return {
    'experimental.chat.system.transform': async (input, output) => {
      try {
        const sid = input?.sessionID || 'default';
        let summary = cache.get(sid);
        if (summary === undefined) {
          const script = path.join(directory || process.cwd(), '.agents', 'bin', 'session-start.mjs');
          const r = spawnSync(process.execPath, [script, '--harness=plain', \`--root=\${directory || process.cwd()}\`], {
            encoding: 'utf8',
            timeout: 2000,
          });
          summary = r.status === 0 ? (r.stdout || '').trim() : '';
          cache.set(sid, summary);
        }
        if (summary && output && Array.isArray(output.system)) {
          output.system.push(summary);
        }
      } catch {
        // Fail-open
      }
    },
  };
};
`;

if (withHooks && removeHooks) {
  console.error('error: --with-hooks and --remove-hooks are mutually exclusive');
  process.exit(2);
}
if (checkOnly && removeHooks) {
  console.error('error: --check and --remove-hooks are mutually exclusive');
  process.exit(2);
}

const harnesses = detectHarnesses();

if (removeHooks) {
  const removed = [];
  const updated = [];
  // Antigravity .agents/hooks.json (named hook object per agy-customizations spec)
  const agyHookPath = '.agents/hooks.json';
  if (fs.existsSync(path.join(target, agyHookPath))) {
    const data = readJsonSafe(agyHookPath);
    let changed = false;
    if (Object.prototype.hasOwnProperty.call(data, 'app-skills-session')) {
      delete data['app-skills-session'];
      changed = true;
    }
    // Also clean up any legacy top-level SessionStart entry referencing session-start.mjs
    if (Array.isArray(data.SessionStart)) {
      const next = data.SessionStart.filter((e) => !String(e?.command || '').includes('session-start.mjs'));
      if (next.length !== data.SessionStart.length) {
        if (next.length) data.SessionStart = next;
        else delete data.SessionStart;
        changed = true;
      }
    }
    if (changed) {
      updated.push(agyHookPath);
      if (!dryRun) fs.writeFileSync(path.join(target, agyHookPath), JSON.stringify(data, null, 2) + '\n');
    }
  }
  // Claude Code .claude/settings.json
  const claudeSettingsPath = '.claude/settings.json';
  if (fs.existsSync(path.join(target, claudeSettingsPath))) {
    const data = readJsonSafe(claudeSettingsPath);
    if (data.hooks && Array.isArray(data.hooks.SessionStart)) {
      const next = data.hooks.SessionStart.filter((grp) => {
        const inner = Array.isArray(grp?.hooks) ? grp.hooks : [];
        return !inner.some((h) => String(h?.command || '').includes('session-start.mjs'));
      });
      if (next.length !== data.hooks.SessionStart.length) {
        if (next.length) data.hooks.SessionStart = next;
        else delete data.hooks.SessionStart;
        updated.push(claudeSettingsPath);
        if (!dryRun) fs.writeFileSync(path.join(target, claudeSettingsPath), JSON.stringify(data, null, 2) + '\n');
      }
    }
  }
  removeFile('.opencode/plugins/app-skills-session.mjs', removed);
  removeFile('.agents/bin/session-start.mjs', removed);
  console.log(`${dryRun ? '[dry-run] ' : ''}removed app-skills hooks (deleted: ${removed.length}, updated: ${updated.length})`);
  process.exit(0);
}
// 1. Canonical .agents/skills and .agents/subagents
copyDir(path.join(kitDir, 'skills'), '.agents/skills');
copyDir(path.join(kitDir, 'subagents'), '.agents/subagents');

const subagentFiles = fs.readdirSync(path.join(kitDir, 'subagents')).filter((f) => f.endsWith('.md')).sort();
const agents = subagentFiles.map((f) => {
  const parsed = parseFrontmatter(fs.readFileSync(path.join(kitDir, 'subagents', f), 'utf8'));
  const stem = path.basename(f, '.md');
  if (parsed.meta.name !== stem) throw new Error(`subagent ${f}: frontmatter name "${parsed.meta.name}" != "${stem}"`);
  if (!parsed.meta.description) throw new Error(`subagent ${f}: missing description`);
  return { file: f, ...parsed };
});

// ROSTER index
const roster = [
  '# Subagent Roster',
  '',
  'Generated by `install-project-kit.mjs`. Edit canonical sources only if customizing roles.',
  '',
  '| Role | Mode | Purpose |',
  '|---|---|---|',
  ...agents.map((a) => `| \`${a.meta.name}\` | \`${a.meta.mode || 'read-write'}\` | ${a.meta.description} |`),
  '',
].join('\n');
write('.agents/subagents/ROSTER.md', roster);

// 2. Per-harness adapters
if (harnesses.includes('claude')) {
  copyDir(path.join(kitDir, 'skills'), '.claude/skills');
  const claudeMd = path.join(target, 'CLAUDE.md');
  if (!fs.existsSync(claudeMd)) {
    write('CLAUDE.md', '@AGENTS.md\n');
  } else if (!fs.readFileSync(claudeMd, 'utf8').includes('@AGENTS.md')) {
    console.warn('WARNING: existing CLAUDE.md does not reference @AGENTS.md; add "@AGENTS.md" manually');
  }
  for (const a of agents) {
    const ro = a.meta.mode === 'read-only';
    const tools = ro ? 'Read, Grep, Glob, Bash' : 'Read, Write, Edit, Grep, Glob, Bash';
    const md = `---\nname: ${a.meta.name}\ndescription: ${yamlStr(a.meta.description)}\ntools: ${tools}\n---\n\n${a.body}\n`;
    write(`.claude/agents/${a.meta.name}.md`, md);
  }
}

if (harnesses.includes('codex')) {
  for (const a of agents) {
    const ro = a.meta.mode === 'read-only';
    const lines = [
      `name = ${tomlStr(a.meta.name)}`,
      `description = ${tomlStr(a.meta.description)}`,
      ...(ro ? [`sandbox_mode = "read-only"`] : []),
      `developer_instructions = ${tomlStr(a.body)}`,
      '',
    ];
    write(`.codex/agents/${a.meta.name}.toml`, lines.join('\n'));
  }
}

if (harnesses.includes('opencode')) {
  for (const a of agents) {
    const ro = a.meta.mode === 'read-only';
    const md = [
      '---',
      `description: ${yamlStr(a.meta.description)}`,
      'mode: subagent',
      ...(ro ? ['permissions:', '  - action: edit', '    resource: "*"', '    effect: deny'] : []),
      '---',
      '',
      a.body,
      '',
    ].join('\n');
    write(`.opencode/agents/${a.meta.name}.md`, md);
  }
}

if (withHooks) {
  write('.agents/bin/session-start.mjs', fs.readFileSync(sessionStartSrc, 'utf8'), { force: true });
  if (harnesses.includes('antigravity')) {
    const agyData = readJsonSafe('.agents/hooks.json');
    agyData['app-skills-session'] = {
      SessionStart: [
        {
          type: 'command',
          command: 'node ./bin/session-start.mjs --harness=antigravity',
          timeout: 10,
        },
      ],
    };
    write('.agents/hooks.json', JSON.stringify(agyData, null, 2) + '\n', { force: true });
  }
  if (harnesses.includes('claude')) {
    const claudeData = readJsonSafe('.claude/settings.json');
    if (!claudeData.hooks || typeof claudeData.hooks !== 'object') claudeData.hooks = {};
    const existing = Array.isArray(claudeData.hooks.SessionStart)
      ? claudeData.hooks.SessionStart.filter((grp) => {
        const inner = Array.isArray(grp?.hooks) ? grp.hooks : [];
        return !inner.some((h) => String(h?.command || '').includes('session-start.mjs'));
      })
      : [];
    existing.push({
      matcher: 'startup|resume|compact',
      hooks: [{ type: 'command', command: 'node .agents/bin/session-start.mjs --harness=claude' }],
    });
    claudeData.hooks.SessionStart = existing;
    write('.claude/settings.json', JSON.stringify(claudeData, null, 2) + '\n', { force: true });
  }
  if (harnesses.includes('opencode')) {
    write('.opencode/plugins/app-skills-session.mjs', OPENCODE_PLUGIN, { force: true });
  }
  if (harnesses.includes('codex')) {
    console.log('note: codex uses the 1-line fallback directive in AGENTS.md (no hook file written)');
  }
}

if (checkOnly) {
  if (drifted.length) {
    drifted.forEach((d) => console.error(`drift: ${d}`));
    process.exit(1);
  }
  console.log(`project-kit in sync (${actions.length} files)`);
  process.exit(0);
}

const skipNote = skipped.length ? `, skipped: ${skipped.length}` : '';
console.log(`${dryRun ? '[dry-run] ' : ''}installed project-kit for [${harnesses.join(', ')}] (${written.length} files${skipNote})`);
if (dryRun) written.forEach((a) => console.log(`  ${a}`));
