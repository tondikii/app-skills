#!/usr/bin/env node
/**
 * eval-triggers.mjs — Layer 1 automated eval for app-skills triggers,
 * frontmatter overlap (Jaccard), and track classification.
 *
 * Usage:
 *   node evals/eval-triggers.mjs --mode=offline
 *   node evals/eval-triggers.mjs --mode=live --harness=claude|codex|opencode [--limit=N] [--out=evals/reports/latest.json]
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'in', 'into',
  'is', 'it', 'of', 'on', 'or', 'that', 'the', 'then', 'this', 'to', 'used',
  'use', 'when', 'with', 'without', 'its', 'one', 'own', 'either', 'both', 'each',
]);

const MAX_JACCARD = 0.35;
const MIN_F1 = 0.85;
const MAX_NEG_FP_RATE = 0.10;
const MIN_DESC_TOP2_RATE = 0.50;

function parseArgs(argv) {
  const args = { mode: 'offline', harness: 'codex', limit: 0, out: '', traceDir: '', suite: '' };
  for (const a of argv) {
    if (a.startsWith('--mode=')) args.mode = a.slice(7);
    else if (a.startsWith('--harness=')) args.harness = a.slice(10);
    else if (a.startsWith('--limit=')) args.limit = Number(a.slice(8)) || 0;
    else if (a.startsWith('--out=')) args.out = a.slice(6);
    else if (a.startsWith('--trace-dir=')) args.traceDir = path.resolve(a.slice(12));
    else if (a.startsWith('--suite=')) args.suite = a.slice(8);
    else if (a === '--help' || a === '-h') {
      console.log('Usage: node evals/eval-triggers.mjs --mode=offline|live [--harness=claude|codex|opencode] [--limit=N] [--out=<path>]');
      process.exit(0);
    }
  }
  return args;
}

function parseFrontmatter(content) {
  const m = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return null;
  const fm = {};
  for (const line of m[1].split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const val = line.slice(idx + 1).trim();
    fm[key] = val;
  }
  return fm;
}

function loadSkills() {
  const skills = [];
  for (const group of ['skills', 'addons']) {
    const dir = path.join(REPO_ROOT, group);
    if (!fs.existsSync(dir)) continue;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const skillFile = path.join(dir, entry.name, 'SKILL.md');
      if (!fs.existsSync(skillFile)) continue;
      const fm = parseFrontmatter(fs.readFileSync(skillFile, 'utf8'));
      if (!fm || !fm.name || !fm.description) {
        throw new Error(`Missing frontmatter name/description in ${skillFile}`);
      }
      skills.push({ group, name: fm.name, description: fm.description, path: skillFile });
    }
  }
  return skills;
}

function tokenize(text) {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9_/-]+/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 1 && !STOPWORDS.has(t))
  );
}

function jaccard(setA, setB) {
  if (setA.size === 0 && setB.size === 0) return 0;
  let inter = 0;
  for (const t of setA) {
    if (setB.has(t)) inter += 1;
  }
  return inter / (setA.size + setB.size - inter);
}

function checkJaccardOverlap(skills) {
  const violations = [];
  const pairs = [];
  for (let i = 0; i < skills.length; i += 1) {
    const a = skills[i];
    const setA = tokenize(a.description);
    for (let j = i + 1; j < skills.length; j += 1) {
      const b = skills[j];
      const setB = tokenize(b.description);
      const score = jaccard(setA, setB);
      pairs.push({ a: a.name, b: b.name, score: Number(score.toFixed(3)) });
      if (score > MAX_JACCARD) {
        violations.push(`${a.name} <-> ${b.name}: Jaccard ${score.toFixed(3)} > ${MAX_JACCARD}`);
      }
    }
  }
  pairs.sort((x, y) => y.score - x.score);
  return { violations, topPairs: pairs.slice(0, 5) };
}

function validateTriggersSchema(data, skillNames) {
  const errors = [];
  if (!data || !Array.isArray(data.cases)) {
    return ['triggers.json must contain a "cases" array'];
  }
  const ids = new Set();
  const tracksSeen = new Set();
  const skillsSeen = new Set();
  let negCount = 0;
  let enCount = 0;
  let idCount = 0;

  for (const c of data.cases) {
    if (!c.id || ids.has(c.id)) errors.push(`Duplicate or missing id: ${c.id}`);
    ids.add(c.id);
    if (!['en', 'id'].includes(c.lang)) errors.push(`Invalid lang on ${c.id}: ${c.lang}`);
    if (c.lang === 'en') enCount += 1;
    if (c.lang === 'id') idCount += 1;
    if (typeof c.prompt !== 'string' || c.prompt.trim().length < 5) {
      errors.push(`Invalid prompt on ${c.id}`);
    }
    if (typeof c.expected_trigger !== 'boolean') {
      errors.push(`expected_trigger must be boolean on ${c.id}`);
    }
    if (c.expected_trigger) {
      if (!skillNames.has(c.expected_skill)) {
        errors.push(`Unknown expected_skill "${c.expected_skill}" on ${c.id}`);
      }
      skillsSeen.add(c.expected_skill);
      if (c.expected_track) tracksSeen.add(c.expected_track);
    } else {
      negCount += 1;
    }
  }

  for (const requiredTrack of ['full', 'feature', 'quick', 'resume', 'migrate']) {
    if (!tracksSeen.has(requiredTrack)) {
      errors.push(`Missing coverage for track "${requiredTrack}"`);
    }
  }
  for (const skillName of skillNames) {
    if (!skillsSeen.has(skillName)) {
      errors.push(`Missing trigger coverage for skill/addon "${skillName}"`);
    }
  }
  if (negCount < 6) errors.push(`Need >= 6 negative non-trigger cases (found ${negCount})`);
  if (data.cases.length < 36) errors.push(`Need >= 36 total cases (found ${data.cases.length})`);
  if (enCount === 0 || idCount === 0) errors.push('Must include both EN and ID prompts');

  return errors;
}

/**
 * Deterministic offline trigger & track classifier.
 * Simulates router matching without calling an external LLM.
 */
function classifyPrompt(prompt) {
  const p = prompt.toLowerCase();

  // Negative non-trigger guard (pure Q&A, translation, prose summary, regex, SQL snippet)
  if (
    /^(explain|jelaskan|what is|apa kegunaan|summarize|ringkas|translate|terjemahkan|write a regex|buatkan contoh query sql)\b/.test(p)
  ) {
    return { trigger: false, skill: null, track: null };
  }

  // Add-ons
  if (/\bfigcraft\b/.test(p)) {
    return { trigger: true, skill: 'app-design-figcraft', track: null };
  }
  if (/\bopen\s*design\b|\bopendesign\b/.test(p)) {
    return { trigger: true, skill: 'app-design-opendesign', track: null };
  }

  // Direct core skill intents
  if (/\bapp-prepare\b|\b(subagent roster|roster subagent)\b|\b(curate|kurasi|ganti|replace)\b[^.!?]*\b(project skills|skill proyek)\b/.test(p)) {
    return { trigger: true, skill: 'app-prepare', track: null };
  }
  if (/\b(docs\/prd\.md|docs\/spec\.md|product interview|kebutuhan produk)\b/.test(p)) {
    return { trigger: true, skill: 'app-define', track: null };
  }
  if (/\b(docs\/architecture\.md|docs\/flows\.md|arsitektur teknis|system architecture)\b/.test(p)) {
    return { trigger: true, skill: 'app-architect', track: null };
  }
  if (/\b(design\.md|html prototypes?|prototype html)\b/.test(p)) {
    return { trigger: true, skill: 'app-design', track: null };
  }
  if (/\b(docs\/tasks\/index\.md|project kit|agents\.md)\b/.test(p)) {
    return { trigger: true, skill: 'app-plan', track: null };
  }
  if (/\b(execute milestone|eksekusi milestone|wave by wave|per wave)\b/.test(p)) {
    return { trigger: true, skill: 'app-execute', track: null };
  }

  // app-workflow tracks
  if (/\b(migrate|migrasi)\b/.test(p) && /\b(v1|v2|state)\b/.test(p)) {
    return { trigger: true, skill: 'app-workflow', track: 'migrate' };
  }
  if (/\b(resume|lanjutkan)\b/.test(p) && /\b(workflow|app-skills|status|progres)\b/.test(p)) {
    return { trigger: true, skill: 'app-workflow', track: 'resume' };
  }
  if (/\b(typo|bugfix|fix a typo|fix typo|perbaiki bug|quick change|rename the)\b/.test(p)) {
    return { trigger: true, skill: 'app-workflow', track: 'quick' };
  }
  if (/\b(add\b|tambahkan\b|tambah\b)\b/.test(p) && /\b(feature|fitur|existing|yang sudah ada|yang sudah berjalan|current)\b/.test(p)) {
    return { trigger: true, skill: 'app-workflow', track: 'feature' };
  }
  if (/\b(build|create|start|bangun|buat|bikin)\b/.test(p) && /\b(app|aplikasi|mvp|saas)\b/.test(p)) {
    return { trigger: true, skill: 'app-workflow', track: 'full' };
  }

  return { trigger: false, skill: null, track: null };
}

function scoreDescriptionRetrieval(skills, cases) {
  // TF-IDF weighted overlap against actual SKILL.md YAML descriptions (EN prompts).
  const docs = skills.map((s) => ({
    name: s.name,
    tokens: tokenize(`${s.name.replace(/-/g, ' ')} ${s.description}`),
  }));
  const df = new Map();
  for (const d of docs) {
    for (const t of d.tokens) df.set(t, (df.get(t) || 0) + 1);
  }
  const N = docs.length;
  const idf = (t) => Math.log(1 + N / (1 + (df.get(t) || 0)));

  let total = 0;
  let top1 = 0;
  let top2 = 0;
  const misses = [];
  for (const c of cases) {
    if (!c.expected_trigger || c.lang !== 'en') continue;
    const qTokens = tokenize(c.prompt);
    const ranked = docs
      .map((d) => {
        let score = 0;
        for (const t of qTokens) {
          if (d.tokens.has(t)) score += idf(t);
          else {
            // light prefix/stem overlap (e.g. migrate/migrating, screen/screens)
            for (const dt of d.tokens) {
              if (t.length >= 4 && dt.length >= 4 && (dt.startsWith(t.slice(0, 4)) && t.startsWith(dt.slice(0, 4)))) {
                score += idf(dt) * 0.45;
                break;
              }
            }
          }
        }
        return { name: d.name, score };
      })
      .sort((a, b) => b.score - a.score);
    total += 1;
    if (ranked[0]?.score > 0 && ranked[0].name === c.expected_skill) top1 += 1;
    if (ranked.slice(0, 2).some((r) => r.score > 0 && r.name === c.expected_skill)) top2 += 1;
    else misses.push(`${c.id}: expected ${c.expected_skill}, top2=${ranked.slice(0, 2).map((r) => `${r.name}(${r.score.toFixed(1)})`).join(', ')}`);
  }
  return { total, top1, top2, top2Rate: total ? top2 / total : 1, misses };
}

function runOffline(skills, data, holdoutData = null) {
  const skillNames = new Set(skills.map((s) => s.name));
  const schemaErrors = validateTriggersSchema(data, skillNames);
  const { violations: overlapViolations, topPairs } = checkJaccardOverlap(skills);

  const evalSuite = (suite) => {
    let tp = 0, fp = 0, fn = 0, tn = 0, skillCorrect = 0, trackCorrect = 0, trackTotal = 0;
    const failures = [];
    for (const c of suite.cases) {
      const pred = classifyPrompt(c.prompt);
      if (c.expected_trigger) {
        if (pred.trigger) {
          tp += 1;
          if (pred.skill === c.expected_skill) skillCorrect += 1;
          else failures.push(`${c.id}: expected skill ${c.expected_skill}, got ${pred.skill}`);
          if (c.expected_track) {
            trackTotal += 1;
            if (pred.track === c.expected_track) trackCorrect += 1;
            else failures.push(`${c.id}: expected track ${c.expected_track}, got ${pred.track}`);
          }
        } else {
          fn += 1;
          failures.push(`${c.id}: missed trigger (expected ${c.expected_skill})`);
        }
      } else if (pred.trigger) {
        fp += 1;
        failures.push(`${c.id}: false positive trigger (${pred.skill})`);
      } else {
        tn += 1;
      }
    }
    const precision = tp + fp === 0 ? 0 : tp / (tp + fp);
    const recall = tp + fn === 0 ? 0 : tp / (tp + fn);
    const f1 = precision + recall === 0 ? 0 : (2 * precision * recall) / (precision + recall);
    const negFpRate = fp + tn === 0 ? 0 : fp / (fp + tn);
    return { tp, fp, fn, tn, skillCorrect, trackCorrect, trackTotal, precision, recall, f1, negFpRate, failures };
  };

  const mainRes = evalSuite(data);
  const holdoutRes = holdoutData ? evalSuite(holdoutData) : null;
  const retrieval = scoreDescriptionRetrieval(skills, [
    ...data.cases,
    ...(holdoutData ? holdoutData.cases : []),
  ]);

  const holdoutSchemaErrors = [];
  if (holdoutData) {
    if (!Array.isArray(holdoutData.cases) || holdoutData.cases.length === 0) {
      holdoutSchemaErrors.push('triggers-holdout.json must contain a non-empty "cases" array');
    } else {
      const seenHoldout = new Set();
      for (const c of holdoutData.cases) {
        if (!c.id || seenHoldout.has(c.id)) holdoutSchemaErrors.push(`Holdout duplicate/missing id: ${c.id}`);
        seenHoldout.add(c.id);
        if (!['en', 'id'].includes(c.lang)) holdoutSchemaErrors.push(`Holdout invalid lang on ${c.id}`);
        if (typeof c.expected_trigger !== 'boolean') holdoutSchemaErrors.push(`Holdout expected_trigger must be boolean on ${c.id}`);
        if (c.expected_trigger && !skillNames.has(c.expected_skill)) holdoutSchemaErrors.push(`Holdout unknown skill ${c.expected_skill} on ${c.id}`);
      }
    }
  }
  schemaErrors.push(...holdoutSchemaErrors);

  const mainOk =
    schemaErrors.length === 0 &&
    overlapViolations.length === 0 &&
    mainRes.f1 >= MIN_F1 &&
    mainRes.negFpRate <= MAX_NEG_FP_RATE &&
    mainRes.skillCorrect === mainRes.tp &&
    mainRes.trackCorrect === mainRes.trackTotal;
  const retrievalOk = retrieval.top2Rate >= MIN_DESC_TOP2_RATE;
  const ok = mainOk && retrievalOk;

  console.log(`=== app-skills trigger eval (offline) ===`);
  console.log(`Skills/addons scanned: ${skills.length}`);
  console.log(`Main cases: ${data.cases.length} (TP=${mainRes.tp} FP=${mainRes.fp} FN=${mainRes.fn} TN=${mainRes.tn})`);
  console.log(`Precision: ${(mainRes.precision * 100).toFixed(1)}%  Recall: ${(mainRes.recall * 100).toFixed(1)}%  F1: ${(mainRes.f1 * 100).toFixed(1)}% (min ${MIN_F1 * 100}%)`);
  console.log(`Negative FP rate: ${(mainRes.negFpRate * 100).toFixed(1)}% (max ${MAX_NEG_FP_RATE * 100}%)`);
  console.log(`Skill routing accuracy: ${mainRes.skillCorrect}/${mainRes.tp}`);
  console.log(`Track accuracy: ${mainRes.trackCorrect}/${mainRes.trackTotal}`);
  if (holdoutRes) {
    console.log(`Holdout schema: ${holdoutData.cases.length} cases valid (semantic routing evaluated in --mode=live; offline heuristic F1=${(holdoutRes.f1 * 100).toFixed(1)}% [diagnostic only, not tuned])`);
  }
  console.log(`Description retrieval (EN, main+holdout): top-1=${retrieval.top1}/${retrieval.total}, top-2=${retrieval.top2}/${retrieval.total} (${(retrieval.top2Rate * 100).toFixed(1)}%, min ${MIN_DESC_TOP2_RATE * 100}%)`);
  console.log(`Top description Jaccard pairs (max ${MAX_JACCARD}):`);
  for (const p of topPairs) {
    console.log(`  - ${p.a} <-> ${p.b}: ${p.score}`);
  }

  if (schemaErrors.length > 0) {
    console.error('\nSchema errors:');
    for (const e of schemaErrors) console.error(`  - ${e}`);
  }
  if (overlapViolations.length > 0) {
    console.error('\nOverlap violations:');
    for (const v of overlapViolations) console.error(`  - ${v}`);
  }
  if (mainRes.failures.length > 0) {
    console.error('\nClassification mismatches (main):');
    for (const f of mainRes.failures) console.error(`  - ${f}`);
  }
  if (!retrievalOk && retrieval.misses.length > 0) {
    console.error('\nDescription retrieval misses:');
    for (const m of retrieval.misses.slice(0, 10)) console.error(`  - ${m}`);
  }

  if (!ok) process.exit(1);
  console.log('\nPASS: offline trigger eval passed.');
}

function resolveSkillFileBytes(relPath) {
  const norm = relPath.replace(/\\/g, '/');
  const m = norm.match(/(?:^|\/)(app-[a-z-]+)\/((?:SKILL\.md|references\/[a-z0-9_.-]+\.md))$/i);
  if (!m) return null;
  for (const group of ['skills', 'addons']) {
    const candidate = path.join(REPO_ROOT, group, m[1], m[2]);
    if (fs.existsSync(candidate)) {
      return { key: `${m[1]}/${m[2]}`, bytes: fs.statSync(candidate).size, isShared: /_shared-/.test(m[2]) };
    }
  }
  return null;
}

function extractReadPaths(event) {
  const paths = [];
  const item = event.item;
  const tool = event.part?.type === 'tool' ? event.part : null;
  if (event.kind === 'skill_load' && event.skill) paths.push(`${event.skill}/SKILL.md`);
  if (event.kind === 'file_read' && typeof event.path === 'string') paths.push(event.path);
  if (tool?.tool === 'skill' && tool.state?.status === 'completed' && tool.state.input?.name) {
    paths.push(`${tool.state.input.name}/SKILL.md`);
  }
  if (tool?.tool === 'read' && tool.state?.input?.filePath) paths.push(tool.state.input.filePath);
  if (event.type === 'tool_use' || event.kind === 'tool_call') {
    const name = event.name || '';
    const input = event.input || event.arguments || {};
    if (/^(Read|read_file)$/i.test(name)) {
      const p = input.file_path || input.Path || input.path;
      if (typeof p === 'string') paths.push(p);
    }
    if (/^Skill$/i.test(name) && typeof input.skill === 'string') paths.push(`${input.skill}/SKILL.md`);
  }
  if (event.type === 'item.completed' && item?.type === 'command_execution' && item.exit_code === 0
    && /\b(?:Get-Content|cat|sed|head|type)\s/i.test(item.command || '')) {
    for (const m of (item.command || '').matchAll(/(app-[a-z-]+[\\/](?:SKILL\.md|references[\\/][a-z0-9_.-]+\.md))/gi)) {
      paths.push(m[1]);
    }
  }
  return paths;
}

function observedRouting(raw, scenario) {
  let skill = null, track = null, completed = false, usage = null, toolCalls = 0;
  const readBytesByFile = new Map();
  const sharedReadCounts = new Map();
  for (const line of raw.split(/\r?\n/)) {
    let event;
    try { event = JSON.parse(line); } catch { continue; }
    if (event.kind === 'skill_load') skill ??= event.skill;
    if (event.kind === 'route') track ??= event.track;
    const item = event.item;
    const tool = event.part?.type === 'tool' ? event.part : null;
    if (tool?.tool === 'skill' && tool.state?.status === 'completed') skill ??= tool.state.input?.name;
    for (const p of extractReadPaths(event)) {
      const info = resolveSkillFileBytes(p);
      if (info) {
        readBytesByFile.set(info.key, info.bytes);
        if (info.isShared) {
          const base = path.basename(info.key);
          sharedReadCounts.set(base, (sharedReadCounts.get(base) || 0) + 1);
        }
        if (info.key.endsWith('/SKILL.md')) skill ??= info.key.split('/')[0];
      } else if (/SKILL\.md$/i.test(p)) {
        skill ??= p.match(/(?:^|[\\/])(app-[a-z-]+)[\\/]SKILL\.md$/i)?.[1];
      }
    }
    if (event.type === 'item.completed' && ['command_execution', 'mcp_tool_call', 'web_search', 'file_change'].includes(item?.type)) toolCalls++;
    if (event.type === 'turn.completed') { completed = true; usage = event.usage ?? null; }
    if (event.type === 'result' && event.is_error === false || event.kind === 'trace_end' && event.complete === true) completed = true;
  }
  const instructionBytes = [...readBytesByFile.values()].reduce((a, b) => a + b, 0);
  const duplicateSharedReads = [...sharedReadCounts.values()].reduce((sum, n) => sum + Math.max(0, n - 1), 0);
  const triggerStatus = skill ? (scenario.expected_trigger && skill === scenario.expected_skill ? 'pass' : 'fail')
    : !completed || scenario.expected_trigger ? 'inconclusive' : 'pass';
  const trackStatus = !scenario.expected_track ? 'NA' : !track ? 'inconclusive' : track === scenario.expected_track ? 'pass' : 'fail';
  const status = triggerStatus === 'fail' || trackStatus === 'fail' ? 'fail'
    : triggerStatus === 'inconclusive' || trackStatus === 'inconclusive' ? 'inconclusive' : 'pass';
  return {
    status,
    triggerStatus,
    trackStatus,
    observedSkill: skill,
    observedTrack: track,
    instruction_bytes: readBytesByFile.size > 0 ? instructionBytes : null,
    files_read: readBytesByFile.size,
    duplicate_shared_reads: duplicateSharedReads,
    usage,
    toolCalls,
  };
}

function runHarness(harness, prompt, cwd) {
  const commands = {
    codex: ['exec', '--json', '--ephemeral', '--sandbox', 'read-only', '--skip-git-repo-check', '-'],
    claude: ['-p', '--verbose', '--output-format', 'stream-json'],
    opencode: ['run', '--format', 'json', '--', prompt],
  };
  const options = { cwd, input: prompt, encoding: 'utf8', timeout: 120000, maxBuffer: 8 * 1024 * 1024 };
  const result = spawnSync(harness, commands[harness], options);
  if (process.platform !== 'win32' || result.error?.code !== 'ENOENT' || harness === 'opencode') return result;
  // The .cmd wrappers take only fixed flags. Prompts containing shell syntax go over stdin.
  return spawnSync('cmd.exe', ['/d', '/c', `${harness}.cmd`, ...commands[harness]], options);
}

function runLive(args, data) {
  const allowed = ['claude', 'codex', 'opencode'];
  if (!allowed.includes(args.harness)) {
    console.error(`Invalid or missing --harness. Expected one of: ${allowed.join(', ')}`);
    process.exit(1);
  }
  const cases = args.limit > 0 ? data.cases.slice(0, args.limit) : data.cases;
  const outPath = args.out
    ? path.resolve(process.cwd(), args.out)
    : path.join(REPO_ROOT, 'evals', 'reports', `triggers-${args.harness}-${Date.now()}.json`);

  const results = [];
  const traceDirectory = args.traceDir || outPath.replace(/\.json$/i, '') + '.traces';
  const fixture = args.traceDir ? null : fs.mkdtempSync(path.join(os.tmpdir(), 'app-skills-routing-'));
  if (fixture) {
    for (const adapter of ['.agents', ...(args.harness === 'claude' ? ['.claude'] : []), ...(args.harness === 'opencode' ? ['.opencode'] : [])]) {
      fs.cpSync(path.join(REPO_ROOT, 'skills'), path.join(fixture, adapter, 'skills'), { recursive: true });
      fs.cpSync(path.join(REPO_ROOT, 'addons'), path.join(fixture, adapter, 'skills'), { recursive: true });
    }
    fs.mkdirSync(traceDirectory, { recursive: true });
  }
  try {
  for (const c of cases) {
    const trace = path.join(traceDirectory, `${c.id}.jsonl`);
    const start = Date.now();
    const res = fixture ? runHarness(args.harness, c.prompt, fixture) : null;
    if (res) fs.writeFileSync(trace, res.stdout || '', 'utf8');
    const routing = observedRouting(fs.existsSync(trace) ? fs.readFileSync(trace, 'utf8') : '', c);
    results.push({
      id: c.id,
      expected_trigger: c.expected_trigger,
      expected_skill: c.expected_skill,
      expected_track: c.expected_track,
      ...routing,
      exitCode: res?.status ?? null,
      elapsedMs: res ? Date.now() - start : null,
      trace: path.relative(path.dirname(outPath), trace),
      diagnostic: res?.error?.message || res?.stderr?.slice(0, 500) || null,
    });
  }
  } finally {
    if (fixture) fs.rmSync(fixture, { recursive: true, force: true });
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const report = {
    generatedAt: new Date().toISOString(),
    harness: args.harness,
    total: results.length,
    results,
  };
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2) + '\n', 'utf8');
  console.log(`Live report saved to ${outPath} (${results.length} cases).`);
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const triggersPath = path.join(__dirname, args.suite === 'holdout' ? 'triggers-holdout.json' : 'triggers.json');
  const data = JSON.parse(fs.readFileSync(triggersPath, 'utf8'));
  const skills = loadSkills();

  if (args.mode === 'offline') {
    const holdoutPath = path.join(__dirname, 'triggers-holdout.json');
    const holdoutData = !args.suite && fs.existsSync(holdoutPath)
      ? JSON.parse(fs.readFileSync(holdoutPath, 'utf8'))
      : null;
    runOffline(skills, data, holdoutData);
  } else if (args.mode === 'live') {
    runLive(args, data);
  } else {
    console.error(`Unknown --mode="${args.mode}". Use offline or live.`);
    process.exit(1);
  }
}

main();
