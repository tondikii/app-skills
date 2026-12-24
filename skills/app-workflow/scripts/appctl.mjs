#!/usr/bin/env node
// appctl: workflow helper for app-skills v2. Node >= 18, no dependencies.
// Usage: node .agents/bin/appctl.mjs [--root=<dir>] <command> [args]
//   status | migrate | check <ids|state|agents|readme> | decide "<what>" "<why>" "<risk>"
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
  if (old.version === 2) { console.log('already v2'); return; }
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

// ---------- status ----------
function status() {
  const s = loadState();
  if (s.version !== 2) fail(['state: version is not 2; run "migrate" first']);
  if (s.track === 'quick') {
    console.log(`project=${s.project_name} track=quick archetype=${s.app_archetype} ui=${s.has_ui} addon=${s.design_addon}`);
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
  console.log(`project=${s.project_name} track=${s.track} archetype=${s.app_archetype} ui=${s.has_ui} addon=${s.design_addon}`);
  console.log('step           status      artifacts');
  rows.forEach((r) => console.log(r));
  console.log(`gates: scope=${s.gates.scope} architecture_design=${s.gates.architecture_design} plan=${s.gates.plan}`);
  mismatches.forEach((m) => console.log(`MISMATCH: ${m}`));
  if (next) {
    console.log(`next: ${next}`);
    console.log('read: ' + STEP_READS[next].join('; '));
  } else {
    console.log(`next: app-execute (active_milestone=${s.active_milestone || 'none'})`);
    console.log('read: docs/tasks/INDEX.md; AGENTS.md');
  }
}

// ---------- check ids ----------
const ID_RE = /\b(?:FR|BR|NFR|SCR|FLW|CMP)-[A-Z0-9]+(?:-[A-Z0-9]+)*\b/g;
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
function idsIn(files) {
  const set = new Set();
  for (const f of files) for (const m of fs.readFileSync(f, 'utf8').matchAll(ID_RE)) set.add(m[0]);
  return set;
}
function checkIds() {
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
  if (problems.length) fail(problems);
  const defined = idsIn(defFiles);
  const used = idsIn(taskFiles);
  for (const id of [...defined].sort()) if (!used.has(id)) problems.push(`ids: ${id} defined but not covered in docs/tasks`);
  for (const id of [...used].sort()) if (!defined.has(id)) problems.push(`ids: ${id} referenced in docs/tasks but not defined`);
  if (problems.length) fail(problems);
  console.log(`ids ok (${defined.size} ids covered)`);
}

// ---------- check agents ----------
function checkAgents() {
  if (!exists('AGENTS.md')) fail(['agents: AGENTS.md not found']);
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
function checkReadme() {
  if (!exists('README.md')) fail(['readme: README.md not found']);
  const text = read('README.md');
  const headings = [...text.matchAll(/^#{1,6}\s+(.+)$/gm)].map((m) => m[1]);
  const problems = [];
  for (const [name, re] of README_SECTIONS) {
    if (!headings.some((h) => re.test(h))) problems.push(`readme: missing section "${name}"`);
  }
  const ph = /\b(TODO|TBD|FIXME)\b|lorem ipsum|\{\{[^}]*\}\}|\[(?:placeholder|insert[^\]]*)\]|<(?:project|app)[ -]name>/i;
  text.split(/\r?\n/).forEach((l, i) => { if (ph.test(l)) problems.push(`readme: placeholder on line ${i + 1}`); });
  if (problems.length) fail(problems);
  console.log('readme ok');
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
  case 'status': status(); break;
  case 'migrate': migrate(); break;
  case 'decide': decide(sub, rest[0], rest[1]); break;
  case 'check':
    if (sub === 'ids') checkIds();
    else if (sub === 'state') {
      const probs = validateState(loadState());
      if (probs.length) fail(probs);
      console.log('state ok');
    } else if (sub === 'agents') checkAgents();
    else if (sub === 'readme') checkReadme();
    else fail(['usage: check <ids|state|agents|readme>']);
    break;
  default:
    fail(['usage: appctl.mjs [--root=<dir>] status | migrate | check <ids|state|agents|readme> | decide "<what>" "<why>" "<risk>"']);
}
