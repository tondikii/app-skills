#!/usr/bin/env node
// appctl: workflow helper for app-skills v2. Node >= 18, no dependencies.
// Usage: node .agents/bin/appctl.mjs [--root=<dir>] <command> [args]
//   status [--json] | migrate | check <all|ids|state|agents|readme|lock> | decisions [--limit=N] | decide "<what>" "<why>" "<risk>"
// Exit code 0 = ok; non-zero = problems (one line per problem on stderr).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const argv = process.argv.slice(2);
let root = process.cwd();
const args = [];
for (const a of argv) {
  if (a.startsWith('--root=')) root = path.resolve(a.slice(7));
  else args.push(a);
}
const P = (...p) => path.join(root, ...p);
const exists = (...p) => fs.existsSync(P(...p));
const hasArtifact = (p) => {
  const full = P(p);
  if (!fs.existsSync(full)) return false;
  if (p.endsWith('/') && fs.statSync(full).isDirectory()) {
    return fs.readdirSync(full).length > 0;
  }
  return true;
};
const read = (...p) => fs.readFileSync(P(...p), 'utf8');
const STATE = P('.agents', 'workflow-state.json');

const STEPS = ['app-define', 'app-architect', 'app-design', 'app-plan'];
const STEP_ARTIFACTS = {
  'app-define': ['docs/PRD.md', 'docs/SPEC.md'],
  'app-architect': ['docs/ARCHITECTURE.md', 'docs/FLOWS.md'],
  'app-design': ['DESIGN.md', 'docs/design/screens/'],
  'app-plan': ['docs/tasks/INDEX.md', 'AGENTS.md', 'README.md'],
};
const STEP_READS = {
  'app-define': ['docs/PRD.md (if exists)', 'docs/SPEC.md (if exists)', '.agents/decisions.md'],
  'app-architect': ['docs/PRD.md', 'docs/SPEC.md', 'docs/ARCHITECTURE.md (if exists)'],
  'app-design': ['docs/SPEC.md (SCR-* and content)', 'docs/FLOWS.md', 'DESIGN.md (if exists)'],
  'app-plan': ['docs/SPEC.md', 'docs/ARCHITECTURE.md', 'docs/FLOWS.md', 'DESIGN.md'],
};
const VALID_STATUS = ['pending', 'in_progress', 'done', 'skipped'];
const TRACKS = ['full', 'feature', 'quick'];
const ARCHETYPES = ['fullstack-web', 'client-only-web', 'mobile-local-db', 'mobile-fullstack', 'desktop', 'cli-api', 'hybrid'];
const ADDONS = ['none', 'figcraft', 'opendesign'];
const CHANGE_PATH = /^docs\/changes\/\d+-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/i;

function fail(problems) {
  for (const p of problems) console.error(p);
  process.exit(1);
}
function loadState() {
  if (!fs.existsSync(STATE)) fail(['state: .agents/workflow-state.json not found']);
  try {
    return JSON.parse(fs.readFileSync(STATE, 'utf8').replace(/^\uFEFF/, ''));
  } catch (e) {
    fail([`state: invalid JSON (${e.message})`]);
  }
}

// ---------- state ----------
function validateState(s) {
  const p = [];
  if (!s || typeof s !== 'object' || Array.isArray(s)) return ['state: expected an object'];
  if (s.version !== 2) p.push(`state: version must be 2 (got ${s.version}); run "migrate"`);
  if (!s.project_name || typeof s.project_name !== 'string') p.push('state: project_name missing');
  if (!TRACKS.includes(s.track)) p.push(`state: track must be one of ${TRACKS.join('|')}`);
  if (!ARCHETYPES.includes(s.app_archetype)) p.push(`state: app_archetype must be one of ${ARCHETYPES.join('|')}`);
  if (typeof s.has_ui !== 'boolean') p.push('state: has_ui must be boolean');
  if (typeof s.has_backend !== 'boolean') p.push('state: has_backend must be boolean');
  if (!ADDONS.includes(s.design_addon)) p.push(`state: design_addon must be one of ${ADDONS.join('|')}`);
  for (const step of STEPS) {
    const e = s.steps && s.steps[step];
    if (!e) { p.push(`state: steps.${step} missing`); continue; }
    if (!VALID_STATUS.includes(e.status)) p.push(`state: steps.${step}.status invalid "${e.status}"`);
    if (!Array.isArray(e.artifacts) || e.artifacts.some(a => typeof a !== 'string')) p.push(`state: steps.${step}.artifacts must be an array of paths`);
  }
  for (const g of ['scope', 'architecture_design', 'plan']) {
    if (typeof (s.gates || {})[g] !== 'boolean') p.push(`state: gates.${g} must be boolean`);
  }
  if (s.active_milestone !== null && typeof s.active_milestone !== 'string') p.push('state: active_milestone must be string or null');
  if (s.active_change != null && (typeof s.active_change !== 'string' || !CHANGE_PATH.test(s.active_change))) {
    p.push('state: active_change must be a docs/changes/<NNN>-<slug>.md path or null');
  }
  if (s.gates && s.steps) {
    if (s.gates.scope === true && s.steps['app-define'] && s.steps['app-define'].status === 'pending') {
      p.push('state: gates.scope is true while steps.app-define is pending');
    }
    if (s.gates.architecture_design === true) {
      if (s.steps['app-architect'] && s.steps['app-architect'].status === 'pending') {
        p.push('state: gates.architecture_design is true while steps.app-architect is pending');
      }
      if (s.has_ui === true && s.steps['app-design'] && s.steps['app-design'].status === 'pending') {
        p.push('state: gates.architecture_design is true while has_ui=true and steps.app-design is pending');
      }
    }
    if (s.gates.plan === true && s.steps['app-plan'] && s.steps['app-plan'].status === 'pending') {
      p.push('state: gates.plan is true while steps.app-plan is pending');
    }
  }
  if (typeof s.active_milestone === 'string' && s.active_milestone.length > 0 && exists('docs', 'tasks')) {
    if (!milestoneFiles(s.active_milestone).length) {
      p.push(`state: active_milestone "${s.active_milestone}" has no matching file in docs/tasks/`);
    }
  }
  return p;
}

function combine(statuses) {
  const defined = statuses.filter(Boolean);
  if (!defined.length || defined.every((x) => x === 'pending')) return 'pending';
  if (statuses.every((x) => x === 'skipped')) return 'skipped';
  if (statuses.every((x) => x === 'done' || x === 'skipped')) return 'done';
  return 'in_progress';
}

function migrate() {
  const old = loadState();
  if (old?.version === 2) { console.log('already v2'); return; }
  if (!old || old.version !== 1) fail(['state: migrate requires explicit version 1']);
  const st = (k) => (old.steps && old.steps[k] ? old.steps[k].status : undefined);
  const steps = {
    'app-define': { status: combine([st('app-prd'), st('app-spec')]), artifacts: [...STEP_ARTIFACTS['app-define']] },
    'app-architect': { status: combine([st('app-architecture'), st('app-flows')]), artifacts: [...STEP_ARTIFACTS['app-architect']] },
    'app-design': { status: combine([st('app-design')]), artifacts: [...STEP_ARTIFACTS['app-design']] },
    'app-plan': {
      status: combine([st('app-curate-skills'), st('app-design-subagents'), st('app-plan-milestones'), st('app-agents-md')]),
      artifacts: [...STEP_ARTIFACTS['app-plan']],
    },
  };
  const hasUi = old.has_ui !== false;
  const designDone = !hasUi || ['done', 'skipped'].includes(steps['app-design'].status);
  const figcraftDone = old.steps && old.steps['app-figcraft-design'] && old.steps['app-figcraft-design'].status === 'done';
  const next = {
    version: 2,
    project_name: old.project_name || path.basename(root),
    track: 'full',
    app_archetype: old.app_archetype || 'hybrid',
    has_ui: hasUi,
    has_backend: old.has_backend !== false,
    design_addon: old.has_figcraft || figcraftDone ? 'figcraft' : 'none',
    steps,
    gates: {
      scope: steps['app-define'].status === 'done',
      architecture_design: steps['app-architect'].status === 'done' && designDone,
      plan: steps['app-plan'].status === 'done',
    },
    active_milestone: old.active_milestone || null,
    migrated_from: 1,
  };
  if (!fs.existsSync(STATE + '.v1.bak')) fs.copyFileSync(STATE, STATE + '.v1.bak', fs.constants.COPYFILE_EXCL);
  const notes = [];
  if (exists('docs', 'DESIGN.md')) {
    if (!exists('DESIGN.md')) {
      fs.renameSync(P('docs', 'DESIGN.md'), P('DESIGN.md'));
      notes.push('moved docs/DESIGN.md -> DESIGN.md (update pointers in AGENTS.md/docs; re-run app-design to upgrade to Google format)');
    } else {
      notes.push('WARNING: both docs/DESIGN.md and root DESIGN.md exist; kept root DESIGN.md and left docs/DESIGN.md untouched');
    }
  }
  writeState(next);
  console.log(`migrated v1 -> v2 (backup: .agents/workflow-state.json.v1.bak)`);
  notes.forEach((n) => console.log(n));
}

// Fill missing fields only; invalid existing values require manual resolution.
function bootstrap(track) {
  let state;
  const fresh = !fs.existsSync(STATE);
  if (!fresh) {
    state = loadState();
    if (!state || typeof state !== 'object' || Array.isArray(state) || state.version !== 2) fail(['state: bootstrap requires v2 or no state; migrate only explicit v1']);
  } else state = { version: 2 };
  if (track && !TRACKS.includes(track)) fail(['bootstrap: invalid track']);
  const defaults = { project_name: path.basename(root), track: track || 'full', app_archetype: 'hybrid', has_ui: true, has_backend: true, design_addon: 'none', active_milestone: null };
  for (const [key, value] of Object.entries(defaults)) if (!(key in state)) state[key] = value;
  if (!('gates' in state)) state.gates = {};
  if (!state.gates || typeof state.gates !== 'object' || Array.isArray(state.gates)) fail(['state: invalid gates; resolve manually']);
  for (const key of ['scope', 'architecture_design', 'plan']) if (!(key in state.gates)) state.gates[key] = false;
  if (!('steps' in state)) state.steps = {};
  if (!state.steps || typeof state.steps !== 'object' || Array.isArray(state.steps)) fail(['state: invalid steps; resolve manually']);
  for (const step of STEPS) {
    if (!(step in state.steps)) state.steps[step] = {};
    const entry = state.steps[step];
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) fail([`state: invalid steps.${step}; resolve manually`]);
    if (!('artifacts' in entry)) entry.artifacts = [...STEP_ARTIFACTS[step]];
    if (!('status' in entry) && Array.isArray(entry.artifacts) && entry.artifacts.every(a => typeof a === 'string')) {
      const gate = { 'app-define': 'scope', 'app-architect': 'architecture_design', 'app-design': 'architecture_design', 'app-plan': 'plan' }[step];
      const drafted = entry.artifacts.length > 0 && entry.artifacts.every(hasArtifact);
      entry.status = state.gates[gate] && drafted ? 'done' : state.gates[gate] || drafted ? 'in_progress' : 'pending';
    }
  }
  const problems = validateState(state);
  if (problems.length) fail(problems);
  writeState(state);
  console.log('state ready; review provisional project and archetype defaults');
}

function writeState(state) {
  fs.mkdirSync(path.dirname(STATE), { recursive: true });
  const temporary = STATE + '.' + process.pid + '.tmp';
  try {
    fs.writeFileSync(temporary, JSON.stringify(state, null, 2) + '\n', { flag: 'wx' });
    fs.renameSync(temporary, STATE);
  } finally {
    fs.rmSync(temporary, { force: true });
  }
}

// ---------- decisions ----------
function readDecisions() {
  const file = P('.agents', 'decisions.md');
  if (!fs.existsSync(file)) return [];
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  const rows = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line.startsWith('|') || !line.endsWith('|')) continue;
    const cols = line.slice(1, -1).split('|').map((c) => c.trim());
    if (cols.length < 4) continue;
    if (/^Date$/i.test(cols[0]) || /^-+$/.test(cols[0].replace(/\s+/g, ''))) continue;
    rows.push({ date: cols[0], what: cols[1], why: cols[2], risk: cols[3] });
  }
  return rows;
}

function showDecisions(extraArgs) {
  let limit = 10;
  for (const a of extraArgs) {
    if (a.startsWith('--limit=')) {
      const n = Number(a.slice(8));
      if (!Number.isInteger(n) || n < 0) fail(['decisions: --limit must be a non-negative integer']);
      limit = n;
    }
  }
  const rows = readDecisions();
  if (!rows.length) {
    console.log('no decisions logged');
    return;
  }
  const shown = limit === 0 ? rows : rows.slice(-limit);
  for (const r of shown) {
    console.log(`${r.date} | ${r.what} | ${r.why} | ${r.risk}`);
  }
}

// ---------- status ----------
function milestoneFiles(id) {
  if (!id) return [];
  const files = listFiles(P('docs', 'tasks'), file => file.toLowerCase().endsWith('.md'));
  const named = files.filter(file => path.basename(file, '.md').toLowerCase() === id.toLowerCase());
  return named.length ? named : files.filter(file => {
    const name = path.basename(file, '.md').toLowerCase();
    return ['-', '_'].some(separator => name.startsWith(id.toLowerCase() + separator));
  });
}

function featureChange(s) {
  if (s.active_change) return { file: s.active_change, candidates: [] };
  const candidates = listFiles(P('docs', 'changes'), file => CHANGE_PATH.test(relative(file))).map(relative).sort();
  const files = milestoneFiles(s.active_milestone);
  const linked = new Set();
  for (const task of files) {
    for (const link of fs.readFileSync(task, 'utf8').matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)) {
      const target = relative(path.resolve(path.dirname(task), link[1]));
      if (candidates.includes(target)) linked.add(target);
    }
  }
  if (linked.size === 1) return { file: [...linked][0], candidates };
  if (linked.size > 1) return { file: null, candidates: [...linked] };
  const open = candidates.filter(file => !/^\s*-\s*(?:\*\*)?Status(?:\*\*)?:\s*(?:\*\*)?shipped\b/im.test(read(file)));
  const choices = open.length ? open : candidates;
  return { file: choices.length === 1 ? choices[0] : null, candidates: choices };
}

function relative(file) {
  return path.relative(root, file).split(path.sep).join('/');
}

function git(...argv) {
  const result = spawnSync('git', argv, { cwd: root, encoding: 'utf8', windowsHide: true, timeout: 3000 });
  return result.status === 0 ? result.stdout.trim() : null;
}

function verificationPath() {
  // A separate record per worktree keeps a post-verification status update out of the checked snapshot.
  const gitDir = git('rev-parse', '--absolute-git-dir');
  return gitDir && path.join(gitDir, 'app-skills-verification.json');
}

function verifiedCommit(s, change) {
  const file = verificationPath();
  if (!file || !fs.existsSync(file)) return null;
  try {
    const evidence = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (evidence.milestone !== s.active_milestone || evidence.change !== change) return null;
    return evidence.commit === git('rev-parse', 'HEAD') && git('status', '--porcelain') === '' ? evidence.commit : null;
  } catch {
    return null;
  }
}

function markVerified(commit) {
  const s = loadState();
  const problems = validateState(s);
  if (problems.length) fail(problems);
  const route = workflowRoute(s);
  if (!s.active_milestone || route.mismatches.length || !route.next.startsWith('app-execute (active_milestone=')) {
    fail(['verification: resolve the active milestone and its gates first']);
  }
  if (!commit || commit !== git('rev-parse', 'HEAD') || git('status', '--porcelain') !== '') {
    fail(['verification: provide the verified full HEAD SHA from a clean checkout']);
  }
  const file = verificationPath();
  if (!file) fail(['verification: Git worktree required']);
  fs.writeFileSync(file, JSON.stringify({ milestone: s.active_milestone, change: route.active_change, commit }) + '\n');
  console.log('verified_ready_for_user for ' + commit);
}

function workflowRoute(s) {
  if (s.track === 'quick') return { next: 'app-execute (task mode)', gate: null, active_change: null, read: ['AGENTS.md (if exists)'], mismatches: [], rows: [] };
  const feature = s.track === 'feature';
  const change = feature ? featureChange(s) : { file: null, candidates: [] };
  const brief = change.file && exists(change.file) ? read(change.file) : '';
  const newUi = brief.match(/^\s*(?:-\s*)?(?:\*\*)?New UI\?(?:\*\*)?:\s*(yes|no)\b/im)?.[1]?.toLowerCase();
  const skipDesign = s.has_ui === false || newUi === 'no';
  const ready = step => ['done', 'skipped'].includes(s.steps[step].status);
  const drafted = step => s.steps[step].status !== 'pending' && s.steps[step].artifacts.every(hasArtifact);
  const mismatches = [];
  const rows = [];
  for (const step of STEPS) {
    const entry = s.steps[step];
    const skipped = (step === 'app-design' && skipDesign) || (step === 'app-architect' && feature);
    const effective = skipped ? 'skipped' : step === 'app-design' && entry.status === 'skipped' ? 'pending' : entry.status;
    const artifacts = step === 'app-define' && feature ? [change.file || 'docs/changes/'] : entry.artifacts;
    const missing = artifacts.filter(file => !hasArtifact(file));
    if (effective === 'done' && missing.length && !(feature && step === 'app-define')) {
      mismatches.push(step + ' is done but missing or empty: ' + missing.join(', '));
    }
    rows.push(step.padEnd(14) + ' ' + effective.padEnd(11) + ' ' + artifacts.join(', '));
  }
  let next, gate = null;
  if (feature && !change.file && change.candidates.length > 1) {
    next = 'select active change';
    mismatches.push('active change is ambiguous: ' + change.candidates.join(', '));
  } else if (feature && change.file && !exists(change.file)) {
    next = 'select active change';
    mismatches.push('active change is missing: ' + change.file);
  } else if (!ready('app-define') || (feature ? !brief : !s.gates.scope)) {
    next = 'app-define';
    if (!feature && drafted(next)) gate = 'scope';
  } else if (!feature && !ready('app-architect')) {
    next = 'app-architect';
  } else if (feature && s.has_ui && !newUi) {
    next = 'confirm feature UI scope';
  } else if (!skipDesign && (s.steps['app-design'].status !== 'done' || (!feature && !s.gates.architecture_design))) {
    next = 'app-design';
    if (!feature && drafted(next)) gate = 'architecture_design';
  } else if (!feature && !s.gates.architecture_design) {
    next = 'app-plan (Architecture+Design gate, architecture only)';
    gate = 'architecture_design';
  } else if (!ready('app-plan') || !s.gates.plan) {
    next = 'app-plan';
    if (drafted(next)) gate = 'plan';
  } else {
    next = 'app-execute (active_milestone=' + (s.active_milestone || 'none') + ')';
    if (s.active_milestone && !mismatches.length && verifiedCommit(s, change.file)) gate = 'exit';
  }
  const milestone = milestoneFiles(s.active_milestone).map(relative);
  const execution = next.startsWith('app-execute');
  const planning = next === 'app-plan';
  const inputs = execution ? [...milestone, 'AGENTS.md'] : (STEP_READS[next] || []);
  let readList = next === 'select active change' ? change.candidates : inputs;
  if (feature && change.file && next !== 'select active change') {
    readList = next === 'confirm feature UI scope' ? [change.file]
      : [change.file, ...readList.filter(file => !file.startsWith('docs/PRD.md'))];
  }
  if (execution && !milestone.length) readList = ['docs/tasks/INDEX.md', ...readList];
  if (gate === 'architecture_design' && skipDesign) readList = ['docs/ARCHITECTURE.md', 'docs/FLOWS.md'];
  if (skipDesign) readList = readList.filter(file => !file.startsWith('DESIGN.md'));
  if (planning || next === 'app-design') {
    readList = [...readList, '.agents/skills-manifest.json (if exists)', '.agents/subagents/ROSTER.md (if needed)'];
  }
  return { next, gate, active_change: change.file, read: readList, mismatches, rows };
}

function status(extraArgs = []) {
  const requestedQuick = extraArgs.includes('--track=quick');
  const s = requestedQuick ? { track: 'quick', project_name: path.basename(root) } : loadState();
  const problems = requestedQuick ? [] : validateState(s);
  if (problems.length) fail(problems);
  const { rows, ...route } = workflowRoute(s);
  const decRows = s.track === 'quick' ? [] : readDecisions();
  const decisions = { count: decRows.length, latest: decRows.at(-1)?.what || null };
  if (extraArgs.includes('--json')) {
    console.log(JSON.stringify({ ...s, ...route, decisions }, null, 2));
    return;
  }
  console.log('project=' + s.project_name + ' track=' + s.track + (s.app_archetype ? ' archetype=' + s.app_archetype + ' ui=' + s.has_ui + ' addon=' + s.design_addon : ''));
  if (rows.length) {
    console.log('step           status      artifacts');
    rows.forEach(row => console.log(row));
    console.log('gates: scope=' + s.gates.scope + ' architecture_design=' + s.gates.architecture_design + ' plan=' + s.gates.plan);
  }
  if (decisions.count) console.log('decisions: ' + decisions.count + ' logged (latest: ' + decisions.latest + ')');
  route.mismatches.forEach(message => console.log('MISMATCH: ' + message));
  console.log('next: ' + route.next);
  if (route.gate) console.log('gate: ' + route.gate);
  console.log('read: ' + route.read.join('; '));
}

// ---------- check ids ----------
const ID_RE = /\b(?:FR|BR|NFR|SCR|FLW|CMP)-[A-Z0-9]+(?:-[A-Z0-9]+)*\b/g;
const ADR_RE = /\bADR-[A-Z0-9]+(?:-[A-Z0-9]+)*\b/g;
function listFiles(dir, filter) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...listFiles(f, filter));
    else if (!filter || filter(f)) out.push(f);
  }
  return out;
}
function idsIn(files, re = ID_RE) {
  const set = new Set();
  for (const f of files) for (const m of fs.readFileSync(f, 'utf8').matchAll(re)) set.add(m[0]);
  return set;
}
function checkIdsProblems() {
  const defFiles = ['docs/SPEC.md', 'docs/FLOWS.md', 'DESIGN.md'].filter((f) => exists(f)).map((f) => P(f));
  let state;
  try { if (fs.existsSync(STATE)) state = JSON.parse(read('.agents/workflow-state.json').replace(/^\uFEFF/, '')); }
  catch { /* check state reports invalid state */ }
  let taskFiles = listFiles(P('docs', 'tasks'), f => f.endsWith('.md'));
  let changeFile = null;
  if (state?.track === 'feature') {
    const { file } = featureChange(state);
    if (!file || !CHANGE_PATH.test(file) || !exists(file)) return { problems: ['ids: select a valid active change brief first'], count: 0 };
    changeFile = P(file);
    defFiles.push(changeFile);
    const linked = taskFiles.filter(task => path.basename(task) !== 'INDEX.md' &&
      [...fs.readFileSync(task, 'utf8').matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)]
        .some(link => path.resolve(path.dirname(task), link[1]) === changeFile));
    const milestones = taskFiles.filter(task => path.basename(task) !== 'INDEX.md');
    taskFiles = state.active_milestone ? milestoneFiles(state.active_milestone) : linked.length ? linked : milestones.length === 1 ? milestones : [];
  }
  const problems = [];
  if (!defFiles.length) problems.push('ids: no SPEC/FLOWS/DESIGN found');
  if (!taskFiles.length) problems.push('ids: no docs/tasks/*.md found');
  if (problems.length) return { problems, count: 0 };
  const defined = idsIn(defFiles);
  const used = idsIn(taskFiles);
  const required = changeFile ? idsIn([changeFile]) : defined;
  for (const id of [...required].sort()) if (!used.has(id)) problems.push(`ids: ${id} defined but not covered in docs/tasks`);
  for (const id of [...used].sort()) if (!defined.has(id)) problems.push(`ids: ${id} referenced in docs/tasks but not defined`);

  // Verify relative .md links inside docs/tasks/INDEX.md
  const indexFile = P('docs', 'tasks', 'INDEX.md');
  if (fs.existsSync(indexFile)) {
    const cleanIndex = fs
      .readFileSync(indexFile, 'utf8')
      .replace(/```[\s\S]*?```/g, '')
      .replace(/`[^`\n]+`/g, '');
    for (const m of cleanIndex.matchAll(/\]\(([^)\s]+)\)/g)) {
      let target = m[1];
      if (/^(?:https?:|mailto:|#)/i.test(target)) continue;
      target = target.split('#')[0];
      if (!target || !target.toLowerCase().endsWith('.md')) continue;
      try { target = decodeURIComponent(target); } catch { /* keep raw */ }
      if (!fs.existsSync(path.resolve(path.dirname(indexFile), target))) {
        problems.push(`ids: INDEX.md broken link ${m[1]}`);
      }
    }
  }

  // Verify ADR-* cited in docs/tasks/*.md are defined in docs/ARCHITECTURE.md
  const taskAdrs = idsIn(taskFiles, ADR_RE);
  if (taskAdrs.size > 0) {
    const archFile = P('docs', 'ARCHITECTURE.md');
    const archAdrs = fs.existsSync(archFile) ? idsIn([archFile], ADR_RE) : new Set();
    for (const adr of [...taskAdrs].sort()) {
      if (!archAdrs.has(adr)) {
        problems.push(`ids: ${adr} referenced in docs/tasks but not defined in docs/ARCHITECTURE.md`);
      }
    }
  }
  return { problems, count: required.size };
}
function checkIds() {
  const { problems, count } = checkIdsProblems();
  if (problems.length) fail(problems);
  console.log(`ids ok (${count} ids covered)`);
}

// ---------- check agents ----------
function checkAgentsProblems() {
  if (!exists('AGENTS.md')) return ['agents: AGENTS.md not found'];
  const text = read('AGENTS.md');
  const lines = text.split(/\r?\n/);
  const problems = [];
  if (lines.length > 100) problems.push(`agents: AGENTS.md has ${lines.length} lines (max 100)`);
  lines.forEach((l, i) => { if (/\b(TODO|TBD)\b/.test(l)) problems.push(`agents: line ${i + 1} has TODO/TBD`); });
  const pathRe = /^(?:[\w.-]+\/)+[\w.-]*$|^[\w-]+\.[A-Za-z0-9]+$|^\.[\w.-]+$/;
  const ignorePaths = new Set(['.env', '.env.local', '.env.development', '.env.production', '.env.test']);
  const seen = new Set();
  for (const m of text.matchAll(/`([^`\n]+)`/g)) {
    const t = m[1].trim();
    if (seen.has(t)) continue;
    seen.add(t);
    if (ignorePaths.has(t) || /[\s*<>{}$|]|^https?:|^-|^@/.test(t) || !pathRe.test(t)) continue;
    if (!exists(t)) problems.push(`agents: path not found: ${t}`);
  }
  return problems;
}
function checkAgents() {
  const problems = checkAgentsProblems();
  if (problems.length) fail(problems);
  console.log('agents ok');
}

// ---------- check readme ----------
const README_SECTIONS = [
  ['overview', /overview|about/i],
  ['features', /features/i],
  ['tech stack', /tech stack|stack/i],
  ['prerequisites', /prerequisites|requirements/i],
  ['setup', /setup|install/i],
  ['run', /\brun\b|usage|quickstart|getting started/i],
  ['test', /\btest/i],
  ['project structure', /structure/i],
  ['documentation', /documentation|docs/i],
  ['troubleshooting', /troubleshooting/i],
];
function checkReadmeProblems() {
  if (!exists('README.md')) return ['readme: README.md not found'];
  const text = read('README.md');
  const headings = [...text.matchAll(/^#{1,6}\s+(.+)$/gm)].map((m) => m[1]);
  const problems = [];
  for (const [name, re] of README_SECTIONS) {
    if (!headings.some((h) => re.test(h))) problems.push(`readme: missing section "${name}"`);
  }
  const ph = /\b(TODO|TBD|FIXME)\b|lorem ipsum|\{\{[^}]*\}\}|\[(?:placeholder|insert[^\]]*)\]|<(?:project|app)[ -]name>/i;
  text.split(/\r?\n/).forEach((l, i) => { if (ph.test(l)) problems.push(`readme: placeholder on line ${i + 1}`); });
  return problems;
}
function checkReadme() {
  const problems = checkReadmeProblems();
  if (problems.length) fail(problems);
  console.log('readme ok');
}

// ---------- check lock ----------
const SHA40_RE = /^[0-9a-f]{40}$/i;
const SHA64_RE = /^[0-9a-f]{64}$/i;
function checkLockProblems() {
  const lockFile = P('.agents', 'skills-lock.json');
  if (!fs.existsSync(lockFile)) return { problems: ['lock: .agents/skills-lock.json not found'], count: 0 };
  let data;
  try {
    data = JSON.parse(fs.readFileSync(lockFile, 'utf8').replace(/^\uFEFF/, ''));
  } catch (e) {
    return { problems: [`lock: invalid JSON (${e.message})`], count: 0 };
  }
  const problems = [];
  if (!data || data.version !== 1) problems.push(`lock: version must be 1 (got ${data && data.version})`);
  if (!data || typeof data.skills !== 'object' || data.skills === null || Array.isArray(data.skills)) {
    problems.push('lock: skills must be a plain object keyed by skill name');
    return { problems, count: 0 };
  }
  const names = Object.keys(data.skills);
  for (const name of names) {
    const entry = data.skills[name];
    if (!entry || typeof entry !== 'object') {
      problems.push(`lock: skills.${name} must be an object`);
      continue;
    }
    if (typeof entry.repo !== 'string' || !entry.repo.includes('/')) {
      problems.push(`lock: skills.${name}.repo must be owner/repo`);
    }
    if (typeof entry.commit !== 'string' || !SHA40_RE.test(entry.commit)) {
      problems.push(`lock: skills.${name}.commit must be a 40-hex commit SHA`);
    }
    if (typeof entry.sha256 !== 'string' || !SHA64_RE.test(entry.sha256)) {
      problems.push(`lock: skills.${name}.sha256 must be a 64-hex SHA-256 digest`);
    }
    if (typeof entry.license !== 'string' || !entry.license.trim()) {
      problems.push(`lock: skills.${name}.license missing`);
    }
    if (typeof entry.audited_at !== 'string' || !entry.audited_at.trim() || Number.isNaN(Date.parse(entry.audited_at))) {
      problems.push(`lock: skills.${name}.audited_at must be a valid ISO date string`);
    }
  }
  return { problems, count: names.length };
}
function checkLock() {
  const { problems, count } = checkLockProblems();
  if (problems.length) fail(problems);
  console.log(`lock ok (${count} skills)`);
}

// ---------- check all ----------
function checkAll() {
  const problems = [];
  const ran = ['state'];
  if (!fs.existsSync(STATE)) {
    problems.push('state: .agents/workflow-state.json not found');
  } else {
    try {
      const s = JSON.parse(fs.readFileSync(STATE, 'utf8').replace(/^\uFEFF/, ''));
      problems.push(...validateState(s));
    } catch (e) {
      problems.push(`state: invalid JSON (${e.message})`);
    }
  }
  if (exists('docs', 'tasks')) { ran.push('ids'); problems.push(...checkIdsProblems().problems); }
  if (exists('AGENTS.md')) { ran.push('agents'); problems.push(...checkAgentsProblems()); }
  if (exists('README.md')) { ran.push('readme'); problems.push(...checkReadmeProblems()); }
  if (exists('.agents', 'skills-lock.json')) { ran.push('lock'); problems.push(...checkLockProblems().problems); }
  if (problems.length) fail(problems);
  console.log(`all ok (${ran.join(', ')})`);
}

// ---------- decide ----------
function decide(what, why, risk) {
  if (!what || !why || !risk) fail(['decide: usage: decide "<what>" "<why>" "<risk if wrong>"']);
  const file = P('.agents', 'decisions.md');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (!fs.existsSync(file)) fs.writeFileSync(file, '# Decisions\n\n| Date | What | Why | Risk if wrong |\n|---|---|---|---|\n');
  const clean = (x) => x.replace(/\|/g, '/').replace(/\s+/g, ' ').trim();
  const date = new Date().toISOString().slice(0, 10);
  fs.appendFileSync(file, `| ${date} | ${clean(what)} | ${clean(why)} | ${clean(risk)} |\n`);
  console.log('decision logged');
}

// ---------- dispatch ----------
const [cmd, sub, ...rest] = args;
switch (cmd) {
  case 'status': status(args.slice(1)); break;
  case 'migrate': migrate(); break;
  case 'bootstrap': bootstrap(args.find(arg => arg.startsWith('--track='))?.slice(8)); break;
  case 'mark-verified': markVerified(sub); break;
  case 'decisions': showDecisions(args.slice(1)); break;
  case 'decide': decide(sub, rest[0], rest[1]); break;
  case 'check':
    if (sub === 'all') checkAll();
    else if (sub === 'ids') checkIds();
    else if (sub === 'state') {
      const probs = validateState(loadState());
      if (probs.length) fail(probs);
      console.log('state ok');
    } else if (sub === 'agents') checkAgents();
    else if (sub === 'readme') checkReadme();
    else if (sub === 'lock') checkLock();
    else fail(['usage: check <all|ids|state|agents|readme|lock>']);
    break;
  default:
    fail(['usage: appctl.mjs [--root=<dir>] status [--json] | migrate | check <all|ids|state|agents|readme|lock> | decisions [--limit=N] | decide "<what>" "<why>" "<risk>"']);
}
