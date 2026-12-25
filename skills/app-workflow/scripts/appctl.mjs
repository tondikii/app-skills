#!/usr/bin/env node
// appctl: workflow helper for app-skills v2. Node >= 18, no dependencies.
// Usage: node .agents/bin/appctl.mjs [--root=<dir>] <command> [args]
//   status [--json] | migrate | check <all|ids|state|agents|readme|lock> | decisions [--limit=N] | decide "<what>" "<why>" "<risk>"
// Exit code 0 = ok; non-zero = problems (one line per problem on stderr).
import fs from 'node:fs';
import path from 'node:path';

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
    if (!Array.isArray(e.artifacts)) p.push(`state: steps.${step}.artifacts must be an array`);
  }
  for (const g of ['scope', 'architecture_design', 'plan']) {
    if (typeof (s.gates || {})[g] !== 'boolean') p.push(`state: gates.${g} must be boolean`);
  }
  if (s.active_milestone !== null && typeof s.active_milestone !== 'string') p.push('state: active_milestone must be string or null');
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
    const prefix = s.active_milestone.toLowerCase();
    const taskMdFiles = fs.readdirSync(P('docs', 'tasks')).filter((f) => f.toLowerCase().endsWith('.md'));
    if (!taskMdFiles.some((f) => f.toLowerCase().startsWith(prefix))) {
      p.push(`state: active_milestone "${s.active_milestone}" has no matching file in docs/tasks/`);
    }
  }
  return p;
}

function combine(statuses) {
  const defined = statuses.filter(Boolean);
  if (!defined.length || defined.every((x) => x === 'pending')) return 'pending';
  if (defined.every((x) => x === 'skipped')) return 'skipped';
  if (defined.every((x) => x === 'done' || x === 'skipped')) return 'done';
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
  fs.copyFileSync(STATE, STATE + '.v1.bak');
  fs.writeFileSync(STATE, JSON.stringify(next, null, 2) + '\n');
  const notes = [];
  if (exists('docs', 'DESIGN.md')) {
    if (!exists('DESIGN.md')) {
      fs.renameSync(P('docs', 'DESIGN.md'), P('DESIGN.md'));
      notes.push('moved docs/DESIGN.md -> DESIGN.md (update pointers in AGENTS.md/docs; re-run app-design to upgrade to Google format)');
    } else {
      notes.push('WARNING: both docs/DESIGN.md and root DESIGN.md exist; kept root DESIGN.md and left docs/DESIGN.md untouched');
    }
  }
  console.log(`migrated v1 -> v2 (backup: .agents/workflow-state.json.v1.bak)`);
  notes.forEach((n) => console.log(n));
}

// Fill missing fields only; invalid existing values require manual resolution.
function bootstrap() {
  let state;
  const fresh = !fs.existsSync(STATE);
  if (!fresh) {
    state = loadState();
    if (!state || typeof state !== 'object' || Array.isArray(state) || state.version !== 2) fail(['state: bootstrap requires v2 or no state; migrate only explicit v1']);
  } else state = { version: 2 };
  const defaults = { project_name: path.basename(root), track: 'full', app_archetype: 'hybrid', has_ui: true, has_backend: true, design_addon: 'none', active_milestone: null };
  for (const [key, value] of Object.entries(defaults)) if (!(key in state)) state[key] = value;
  if (!('gates' in state)) state.gates = {};
  if (!state.gates || typeof state.gates !== 'object' || Array.isArray(state.gates)) fail(['state: invalid gates; resolve manually']);
  for (const key of ['scope', 'architecture_design', 'plan']) if (!(key in state.gates)) state.gates[key] = false;
  if (!('steps' in state)) state.steps = {};
  if (!state.steps || typeof state.steps !== 'object' || Array.isArray(state.steps)) fail(['state: invalid steps; resolve manually']);
  for (const step of STEPS) {
    if (!(step in state.steps)) state.steps[step] = { status: fresh ? 'pending' : 'in_progress', artifacts: [...STEP_ARTIFACTS[step]] };
    const entry = state.steps[step];
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) fail([`state: invalid steps.${step}; resolve manually`]);
    if (!('status' in entry)) entry.status = 'in_progress';
    if (!('artifacts' in entry)) entry.artifacts = [...STEP_ARTIFACTS[step]];
  }
  const problems = validateState(state);
  if (problems.length) fail(problems);
  fs.mkdirSync(path.dirname(STATE), { recursive: true });
  fs.writeFileSync(STATE, JSON.stringify(state, null, 2) + '\n');
  console.log('state ready; review provisional project and archetype defaults');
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
function status(extraArgs = []) {
  const asJson = extraArgs.includes('--json');
  const s = loadState();
  const problems = validateState(s);
  if (problems.length) fail(problems);
  const decRows = readDecisions();
  const decisionsSummary = {
    count: decRows.length,
    latest: decRows.length ? decRows[decRows.length - 1].what : null,
  };
  if (s.track === 'quick') {
    const payload = {
      version: s.version,
      project_name: s.project_name,
      track: s.track,
      app_archetype: s.app_archetype,
      has_ui: s.has_ui,
      has_backend: s.has_backend,
      design_addon: s.design_addon,
      steps: s.steps,
      gates: s.gates,
      active_milestone: s.active_milestone,
      next: 'app-execute (task mode)',
      read: ['AGENTS.md (if exists)'],
      mismatches: [],
      decisions: decisionsSummary,
    };
    if (asJson) { console.log(JSON.stringify(payload, null, 2)); return; }
    console.log(`project=${s.project_name} track=quick archetype=${s.app_archetype} ui=${s.has_ui} addon=${s.design_addon}`);
    if (decisionsSummary.count > 0) {
      console.log(`decisions: ${decisionsSummary.count} logged (latest: ${decisionsSummary.latest})`);
    }
    console.log('next: app-execute (task mode)');
    console.log('read: AGENTS.md (if exists)');
    return;
  }
  const rows = [];
  const mismatches = [];
  let next = null;
  const featureChanges = s.track === 'feature' ? listFiles(P('docs', 'changes'), (f) => f.endsWith('.md')) : [];
  for (const step of STEPS) {
    const e = s.steps[step];
    const skipped = (step === 'app-design' && s.has_ui === false) || (step === 'app-architect' && s.track === 'feature' && e.status === 'skipped');
    const eff = skipped ? 'skipped' : e.status;
    const isFeatureDefine = s.track === 'feature' && step === 'app-define';
    const artifacts = isFeatureDefine && featureChanges.length ? ['docs/changes/'] : e.artifacts;
    const missing = isFeatureDefine && featureChanges.length
      ? []
      : e.artifacts.filter((a) => !hasArtifact(a));
    if (eff === 'done' && missing.length) mismatches.push(`${step} is done but missing or empty: ${missing.join(', ')}`);
    rows.push(`${step.padEnd(14)} ${eff.padEnd(11)} ${artifacts.join(', ')}`);
    if (!next && !['done', 'skipped'].includes(eff)) next = step;
  }
  const nextLabel = next || `app-execute (active_milestone=${s.active_milestone || 'none'})`;
  const readList = next ? STEP_READS[next] : ['docs/tasks/INDEX.md', 'AGENTS.md'];
  if (asJson) {
    console.log(JSON.stringify({
      version: s.version,
      project_name: s.project_name,
      track: s.track,
      app_archetype: s.app_archetype,
      has_ui: s.has_ui,
      has_backend: s.has_backend,
      design_addon: s.design_addon,
      steps: s.steps,
      gates: s.gates,
      active_milestone: s.active_milestone,
      next: nextLabel,
      read: readList,
      mismatches,
      decisions: decisionsSummary,
    }, null, 2));
    return;
  }
  console.log(`project=${s.project_name} track=${s.track} archetype=${s.app_archetype} ui=${s.has_ui} addon=${s.design_addon}`);
  console.log('step           status      artifacts');
  rows.forEach((r) => console.log(r));
  console.log(`gates: scope=${s.gates.scope} architecture_design=${s.gates.architecture_design} plan=${s.gates.plan}`);
  if (decisionsSummary.count > 0) {
    console.log(`decisions: ${decisionsSummary.count} logged (latest: ${decisionsSummary.latest})`);
  }
  mismatches.forEach((m) => console.log(`MISMATCH: ${m}`));
  console.log(`next: ${nextLabel}`);
  console.log('read: ' + readList.join('; '));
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
  if (fs.existsSync(STATE)) {
    try {
      const s = JSON.parse(fs.readFileSync(STATE, 'utf8').replace(/^\uFEFF/, ''));
      if (s.track === 'feature') defFiles.push(...listFiles(P('docs', 'changes'), (f) => f.endsWith('.md')));
    } catch { /* ignore invalid state here; check state handles it */ }
  }
  const taskFiles = listFiles(P('docs', 'tasks'), (f) => f.endsWith('.md'));
  const problems = [];
  if (!defFiles.length) problems.push('ids: no SPEC/FLOWS/DESIGN found');
  if (!taskFiles.length) problems.push('ids: no docs/tasks/*.md found');
  if (problems.length) return { problems, count: 0 };
  const defined = idsIn(defFiles);
  const used = idsIn(taskFiles);
  for (const id of [...defined].sort()) if (!used.has(id)) problems.push(`ids: ${id} defined but not covered in docs/tasks`);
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
  return { problems, count: defined.size };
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
  case 'bootstrap': bootstrap(); break;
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
