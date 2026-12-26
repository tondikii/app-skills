#!/usr/bin/env node
/**
 * measure-budgets.mjs — Exact byte & token budget tracker for app-skills.
 *
 * Usage:
 *   node scripts/measure-budgets.mjs [--check] [--markdown] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_ROOT = path.resolve(__dirname, '..');

function fileBytes(root, relPath) {
  const full = path.join(root, relPath);
  if (!fs.existsSync(full)) return 0;
  return fs.statSync(full).size;
}

function existingPaths(root, relPaths) {
  return relPaths.filter((p) => fs.existsSync(path.join(root, p)));
}

function frontmatter(text) {
  const m = text.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return {};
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

function sumUnique(root, relPaths) {
  const seen = new Set();
  let bytes = 0;
  const files = [];
  for (const rel of relPaths) {
    if (seen.has(rel)) continue;
    const full = path.join(root, rel);
    if (!fs.existsSync(full)) continue;
    seen.add(rel);
    const sz = fs.statSync(full).size;
    bytes += sz;
    files.push({ path: rel, bytes: sz });
  }
  return { bytes, est_tokens: Math.ceil(bytes / 4), count: files.length, files };
}

function getTrackSets(root) {
  const hasSplitExec = fs.existsSync(path.join(root, 'skills/app-execute/references/recovery-and-review.md'));
  const execRecovery = hasSplitExec
    ? ['skills/app-execute/references/recovery-and-review.md']
    : ['skills/app-execute/references/execution-protocols.md'];
  const execMilestone = hasSplitExec
    ? [
        'skills/app-execute/references/delegation-and-parallel.md',
        'skills/app-execute/references/recovery-and-review.md',
        'skills/app-execute/references/exit-gate-report.md',
      ]
    : ['skills/app-execute/references/execution-protocols.md'];

  // Shared protocol is read once per session in the polished model; we also report worst-case deduplicated.
  const sharedOnce = [
    'shared/interaction-protocol.md',
    'shared/harness-adapters.md',
  ];

  const quick = [
    'skills/app-workflow/SKILL.md',
    'skills/app-execute/SKILL.md',
    'skills/app-execute/references/git-safety.md',
    ...sharedOnce,
  ];

  const quick_recovery = [
    ...quick,
    ...execRecovery,
  ];

  const feature_no_ui = [
    ...sharedOnce,
    'skills/app-workflow/SKILL.md',
    'skills/app-workflow/references/state-schema.md',
    'skills/app-define/SKILL.md',
    'skills/app-define/references/feature-brief-template.md',
    'skills/app-prepare/SKILL.md',
    'skills/app-plan/SKILL.md',
    'skills/app-plan/references/milestone-templates.md',
    'skills/app-execute/SKILL.md',
    'skills/app-execute/references/git-safety.md',
    ...execMilestone,
  ];

  const full_nextjs_ui = [
    ...sharedOnce,
    'skills/app-workflow/SKILL.md',
    'skills/app-workflow/references/state-schema.md',
    'skills/app-define/SKILL.md',
    'skills/app-define/references/prd-template.md',
    'skills/app-define/references/spec-template.md',
    'skills/app-architect/SKILL.md',
    'skills/app-architect/references/tech-stack-guide.md',
    'skills/app-architect/references/stack-recipes.md',
    'skills/app-architect/references/folder-patterns.md',
    'skills/app-architect/references/code-standard-guide.md',
    'skills/app-architect/references/code-standard-template.md',
    'skills/app-architect/references/code-standard-frontend.md',
    'skills/app-architect/references/code-standard-backend.md',
    'skills/app-architect/references/code-standard-database.md',
    'skills/app-architect/references/code-standard-testing.md',
    'skills/app-architect/references/code-standard-enforcement.md',
    'skills/app-architect/references/architecture-template.md',
    'skills/app-architect/references/flows-template.md',
    'skills/app-architect/references/security-and-privacy.md',
    'skills/app-prepare/SKILL.md',
    'skills/app-prepare/references/curate-skills.md',
    'skills/app-prepare/references/design-subagents.md',
    'skills/app-design/SKILL.md',
    'skills/app-design/references/visual-reference-discovery.md',
    'skills/app-design/references/motion-and-anti-slop.md',
    'skills/app-design/references/prototype-protocol.md',
    'skills/app-design/references/design-md-template.md',
    'skills/app-plan/SKILL.md',
    'skills/app-plan/references/milestone-templates.md',
    'skills/app-plan/references/agents-md-template.md',
    'skills/app-plan/references/readme-template.md',
    'skills/app-plan/references/ci-templates.md',
    'skills/app-execute/SKILL.md',
    'skills/app-execute/references/git-safety.md',
    ...execMilestone,
    'skills/app-execute/references/e2e-web.md',
    'skills/app-execute/references/nfr-gates.md',
  ];

  return {
    quick: existingPaths(root, quick),
    quick_recovery: existingPaths(root, quick_recovery),
    feature_no_ui: existingPaths(root, feature_no_ui),
    full_nextjs_ui: existingPaths(root, full_nextjs_ui),
  };
}

export function loadBudgets(root = DEFAULT_ROOT) {
  const p = path.join(root, 'scripts', 'budgets.json');
  if (!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

export function measureBudgets(root = DEFAULT_ROOT) {
  const budgets = loadBudgets(root);

  // Startup metadata across all 9 top-level skills + addons
  let startupMetadataBytes = 0;
  const startupItems = [];
  const skills = {};
  for (const group of ['skills', 'addons']) {
    const dir = path.join(root, group);
    if (!fs.existsSync(dir)) continue;
    for (const name of fs.readdirSync(dir).sort()) {
      const f = path.join(dir, name, 'SKILL.md');
      if (!fs.existsSync(f)) continue;
      const text = fs.readFileSync(f, 'utf8');
      const fm = frontmatter(text);
      const metaStr = `${fm.name || name}: ${fm.description || ''}`;
      const metaBytes = Buffer.byteLength(metaStr, 'utf8');
      startupMetadataBytes += metaBytes;
      startupItems.push({ name, bytes: metaBytes });
      skills[name] = fs.statSync(f).size;
    }
  }

  // Project-kit skills
  const projectKitSkills = {};
  const kitDir = path.join(root, 'skills', 'app-plan', 'assets', 'project-kit', 'skills');
  if (fs.existsSync(kitDir)) {
    for (const name of fs.readdirSync(kitDir).sort()) {
      const f = path.join(kitDir, name, 'SKILL.md');
      if (fs.existsSync(f)) projectKitSkills[name] = fs.statSync(f).size;
    }
  }

  // Shared protocol files
  const shared = {};
  const sharedDir = path.join(root, 'shared');
  if (fs.existsSync(sharedDir)) {
    for (const name of fs.readdirSync(sharedDir).filter((x) => x.endsWith('.md')).sort()) {
      shared[name] = fs.statSync(path.join(sharedDir, name)).size;
    }
  }

  // Per-track sets (deduplicated read-once)
  const trackSets = getTrackSets(root);
  const tracks = {};
  for (const [name, list] of Object.entries(trackSets)) {
    tracks[name] = sumUnique(root, list);
  }

  // Budget violations
  const violations = [];
  if (budgets) {
    if (budgets.startup_metadata_max_bytes && startupMetadataBytes > budgets.startup_metadata_max_bytes) {
      violations.push(`budget: startup metadata ${startupMetadataBytes} B > ${budgets.startup_metadata_max_bytes} B`);
    }
    const skillCaps = budgets.skill_md_max_bytes || {};
    for (const [name, sz] of Object.entries(skills)) {
      const cap = skillCaps[name] ?? skillCaps.default;
      if (cap && sz > cap) violations.push(`budget: SKILL.md "${name}" ${sz} B > ${cap} B`);
    }
    const kitCap = skillCaps['project-kit'];
    if (kitCap) {
      for (const [name, sz] of Object.entries(projectKitSkills)) {
        if (sz > kitCap) violations.push(`budget: project-kit SKILL.md "${name}" ${sz} B > ${kitCap} B`);
      }
    }
    const sharedCaps = budgets.shared_max_bytes || {};
    for (const [name, sz] of Object.entries(shared)) {
      const cap = sharedCaps[name];
      if (cap && sz > cap) violations.push(`budget: shared/${name} ${sz} B > ${cap} B`);
    }
    const trackCaps = budgets.track_max_bytes || {};
    for (const [name, info] of Object.entries(tracks)) {
      const cap = trackCaps[name];
      if (cap && info.bytes > cap) violations.push(`budget: track "${name}" ${info.bytes} B > ${cap} B`);
    }
  }

  return {
    startup_metadata_bytes: startupMetadataBytes,
    startup_metadata_est_tokens: Math.ceil(startupMetadataBytes / 4),
    startup_items: startupItems,
    skills,
    project_kit_skills: projectKitSkills,
    shared,
    tracks,
    budgets,
    violations,
    fileBytes: (rel) => fileBytes(root, rel),
  };
}

function formatMarkdown(report) {
  const lines = [
    '| Metric | Bytes | Est. Tokens | Cap (Bytes) | Status |',
    '| --- | ---: | ---: | ---: | --- |',
  ];
  const b = report.budgets || {};
  const row = (label, bytes, cap) => {
    const tok = Math.ceil(bytes / 4);
    const status = cap ? (bytes <= cap ? 'PASS' : 'FAIL') : 'INFO';
    lines.push(`| ${label} | ${bytes} | ${tok} | ${cap ?? '—'} | ${status} |`);
  };
  row('Startup metadata (9 skills/addons)', report.startup_metadata_bytes, b.startup_metadata_max_bytes);
  for (const [k, info] of Object.entries(report.tracks)) {
    row(`Track: \`${k}\` (${info.count} files)`, info.bytes, b.track_max_bytes?.[k]);
  }
  for (const [k, sz] of Object.entries(report.shared)) {
    row(`Shared: \`${k}\``, sz, b.shared_max_bytes?.[k]);
  }
  for (const [k, sz] of Object.entries(report.skills)) {
    const cap = b.skill_md_max_bytes?.[k] ?? b.skill_md_max_bytes?.default;
    row(`SKILL.md: \`${k}\``, sz, cap);
  }
  for (const [k, sz] of Object.entries(report.project_kit_skills)) {
    row(`Project-kit: \`${k}\``, sz, b.skill_md_max_bytes?.['project-kit']);
  }
  return lines.join('\n');
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMain) {
  const args = process.argv.slice(2);
  const report = measureBudgets(DEFAULT_ROOT);
  if (args.includes('--json')) {
    const { fileBytes: _omit, ...serializable } = report;
    console.log(JSON.stringify(serializable, null, 2));
  } else if (args.includes('--markdown')) {
    console.log(formatMarkdown(report));
  } else {
    console.log(formatMarkdown(report));
  }
  if (args.includes('--check') && report.violations.length > 0) {
    console.error('\nBudget violations:');
    for (const v of report.violations) console.error(`  - ${v}`);
    process.exit(1);
  }
}
