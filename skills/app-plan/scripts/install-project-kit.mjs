#!/usr/bin/env node
// Installs the ready-made project-kit into a target project and emits per-harness adapters.
// --with-hooks is opt-in, project-local only (never writes user-global config), and reversible via --remove-hooks.
// Usage: node install-project-kit.mjs --target=<dir> [--harness=auto|all|antigravity,claude,codex,opencode] [--skills=<names>] [--roles=<names>] [--dry-run] [--no-overwrite] [--check] [--with-hooks] [--remove-hooks] [--help]
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const kitDir = path.resolve(here, '..', 'assets', 'project-kit');
const sessionStartSrc = path.resolve(here, '..', '..', 'app-workflow', 'scripts', 'session-start.mjs');
const appctlSrc = path.join(path.dirname(sessionStartSrc), 'appctl.mjs');

let target = process.cwd();
let harnessArg = 'auto';
let skillSelection;
let roleSelection;
const dryRun = process.argv.includes('--dry-run');
const noOverwrite = process.argv.includes('--no-overwrite');
const checkOnly = process.argv.includes('--check');
const withHooks = process.argv.includes('--with-hooks');
const removeHooks = process.argv.includes('--remove-hooks');
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log('Usage: node install-project-kit.mjs --target=<dir> [--harness=auto|all|antigravity,claude,codex,opencode] [--skills=<names>] [--roles=<names>] [--dry-run] [--no-overwrite] [--check] [--with-hooks] [--remove-hooks]');
  console.log('Note: --with-hooks is opt-in, writes project-local files only, and is reversible via --remove-hooks.');
  process.exit(0);
}
for (const a of process.argv.slice(2)) {
  if (a.startsWith('--target=')) target = path.resolve(a.slice(9));
  else if (a.startsWith('--harness=')) harnessArg = a.slice(10);
  else if (a.startsWith('--skills=')) skillSelection = a.slice(9);
  else if (a.startsWith('--roles=')) roleSelection = a.slice(8);
}

const ALL_HARNESSES = ['antigravity', 'claude', 'codex', 'opencode'];
const selective = skillSelection !== undefined || roleSelection !== undefined;
const selection = (arg) => [...new Set(arg.split(',').map((s) => s.trim()).filter(Boolean))];
const validName = (name) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name);
const rosterDir = '.agents/subagents';
const adapterIndex = rosterDir + '/.kit-adapters.json';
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
function resolveTargetPath(relPath) {
  if (typeof relPath !== 'string' || !relPath || path.isAbsolute(relPath)) {
    throw new Error(`Invalid relative target path: ${relPath}`);
  }
  const full = path.resolve(target, relPath);
  const rel = path.relative(target, full);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`Target path escapes project root: ${relPath}`);
  }
  return full;
}
function write(relPath, content, { force = false } = {}) {
  actions.push(relPath);
  const full = resolveTargetPath(relPath);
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
  const full = resolveTargetPath(relPath);
  if (!fs.existsSync(full)) return;
  removed.push(relPath);
  if (!dryRun) fs.unlinkSync(full);
}
function readJsonSafe(relPath) {
  const full = resolveTargetPath(relPath);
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
  return {
    'experimental.chat.system.transform': async (_input, output) => {
      try {
          const script = path.join(directory || process.cwd(), '.agents', 'bin', 'session-start.mjs');
          const r = spawnSync(process.execPath, [script, '--harness=plain', \`--root=\${directory || process.cwd()}\`], {
            encoding: 'utf8',
            shell: false,
            timeout: 10000,
            windowsHide: true,
          });
        const summary = r.status === 0 ? (r.stdout || '').trim() : '';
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

const claudeHookCommand = 'node .agents/bin/session-start.mjs --harness=claude';
function withoutManagedClaudeHook(groups) {
  return groups.flatMap((group) => {
    if (!Array.isArray(group?.hooks)) return [group];
    const hooks = group.hooks.filter((hook) => hook?.type !== 'command' || hook.command !== claudeHookCommand);
    if (hooks.length === group.hooks.length) return [group];
    return hooks.length ? [{ ...group, hooks }] : [];
  });
}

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
      const next = data.SessionStart.filter((e) => e?.command !== 'node ./bin/session-start.mjs --harness=antigravity');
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
      const next = withoutManagedClaudeHook(data.hooks.SessionStart);
      if (JSON.stringify(next) !== JSON.stringify(data.hooks.SessionStart)) {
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
const kitSkills = path.join(kitDir, 'skills');
const kitRoles = path.join(kitDir, 'subagents');
const stockFiles = fs.readdirSync(kitRoles).filter((f) => f.endsWith('.md')).sort();
const skillNames = selective ? selection(skillSelection ?? '') : fs.readdirSync(kitSkills);
const subagentFiles = selective ? selection(roleSelection ?? '').map((name) => name + '.md') : stockFiles;
const updateRoles = !selective || roleSelection !== undefined;
for (const name of skillNames) {
  if (!validName(name) || !fs.existsSync(path.join(kitSkills, name, 'SKILL.md'))) {
    throw new Error('unknown kit skill: ' + name);
  }
}
const agents = subagentFiles.map((f) => {
  const stem = f.slice(0, -3);
  if (!validName(stem)) throw new Error('invalid role name: ' + stem);
  const rel = rosterDir + '/' + f;
  const local = path.join(target, rel);
  const exists = fs.existsSync(local);
  const source = (selective || noOverwrite) && exists ? local : path.join(kitRoles, f);
  const content = fs.readFileSync(source, 'utf8');
  const parsed = parseFrontmatter(content);
  if (parsed.meta.name !== stem) throw new Error(`subagent ${f}: frontmatter name "${parsed.meta.name}" != "${stem}"`);
  if (!parsed.meta.description) throw new Error(`subagent ${f}: missing description`);
  if (!['read-only', 'read-write'].includes(parsed.meta.mode)) throw new Error('invalid role mode: ' + f);
  return { ...parsed, rel, content, exists };
});

for (const name of skillNames) {
  const destinations = ['.agents/skills', ...(harnesses.includes('claude') ? ['.claude/skills'] : [])];
  for (const dir of destinations) {
    const rel = dir + '/' + name;
    if (selective && fs.existsSync(path.join(target, rel)) && !checkOnly) skipped.push(rel);
    else copyDir(path.join(kitSkills, name), rel);
  }
}
for (const a of agents) {
  if (!selective || !a.exists || checkOnly) write(a.rel, a.content);
}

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
if (updateRoles) {
  const rel = rosterDir + '/ROSTER.md';
  const full = path.join(target, rel);
  if (selective) {
    const current = fs.existsSync(full) ? norm(fs.readFileSync(full, 'utf8')) : '# Subagent Roster\n';
    const block = '<!-- app-skills roster -->\n' + roster.split('\n').slice(4).join('\n') + '<!-- /app-skills roster -->';
    const managed = /<!-- app-skills roster -->[\s\S]*?<!-- \/app-skills roster -->/;
    const legacy = /Generated by `install-project-kit\.mjs`[^\n]*\n\n(?:\|[^\n]*\n)+/;
    const updated = managed.test(current) ? current.replace(managed, () => block)
      : legacy.test(current) ? current.replace(legacy, () => block + '\n')
        : current.trimEnd() + '\n\n' + block + '\n';
    write(rel, updated, { force: true });
  } else {
    write(rel, roster);
  }
}

const previous = selective && updateRoles ? readJsonSafe(adapterIndex) : {};
const next = {};
const digest = (content) => createHash('sha256').update(norm(content)).digest('hex');
function writeAdapter(rel, content) {
  const full = path.join(target, rel);
  if (selective && fs.existsSync(full)) {
    const hash = digest(fs.readFileSync(full, 'utf8'));
    if (hash !== previous[rel] && hash !== digest(content)) {
      console.warn('preserved custom adapter: ' + rel);
      return;
    }
  }
  next[rel] = digest(content);
  write(rel, content, { force: selective });
}

// 2. Per-harness adapters
if (harnesses.includes('claude')) {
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
    writeAdapter(`.claude/agents/${a.meta.name}.md`, md);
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
    writeAdapter(`.codex/agents/${a.meta.name}.toml`, lines.join('\n'));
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
    writeAdapter(`.opencode/agents/${a.meta.name}.md`, md);
  }
}

if (updateRoles) {
  const removed = [];
  for (const [rel, hash] of Object.entries(previous)) {
    const match = rel.match(/^\.(claude|codex|opencode)\/agents\/([a-z0-9-]+)\.(md|toml)$/);
    if (!match || Object.hasOwn(next, rel)) continue;
    const [, harness, name] = match;
    if (agents.some((a) => a.meta.name === name) && !harnesses.includes(harness)) {
      next[rel] = hash;
      continue;
    }
    const full = path.join(target, rel);
    if (!fs.existsSync(full) || digest(fs.readFileSync(full, 'utf8')) !== hash) continue;
    if (checkOnly) drifted.push(rel);
    else removeFile(rel, removed);
  }
  for (const rel of removed) console.log((dryRun ? 'would remove ' : 'removed ') + rel);
  write(adapterIndex, JSON.stringify(next, null, 2) + '\n', { force: selective });
}

if (withHooks) {
  write('.agents/bin/appctl.mjs', fs.readFileSync(appctlSrc, 'utf8'));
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
      ? withoutManagedClaudeHook(claudeData.hooks.SessionStart)
      : [];
    existing.push({
      matcher: 'startup|resume|compact',
      hooks: [{ type: 'command', command: claudeHookCommand }],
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
