#!/usr/bin/env node
// Deterministic assembler for docs/CODE_STANDARD.md. Node >= 18, zero dependencies.
// Usage:
//   node build-code-standard.mjs --layers=frontend,backend,database,testing,enforcement \
//     --project="My App" --stack="Next.js + Postgres" [--out=docs/CODE_STANDARD.md] [--root=<dir>] [--dry-run] [--check] [--force]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REFS_DIR = path.resolve(__dirname, '..', 'references');

const LAYER_DEFS = [
  { id: 'frontend', label: 'Web Frontend', file: 'code-standard-frontend.md', optional: true },
  { id: 'mobile', label: 'Mobile', file: 'code-standard-mobile.md', optional: true },
  { id: 'backend', label: 'Backend / API / Async', file: 'code-standard-backend.md', optional: true },
  { id: 'database', label: 'Database / Persistence', file: 'code-standard-database.md', optional: true },
  { id: 'extra-runtimes', label: 'Extra Runtimes (Desktop / CLI / AI)', file: 'code-standard-extra-runtimes.md', optional: true },
  { id: 'testing', label: 'Testing', file: 'code-standard-testing.md', optional: false },
];
const VALID_LAYERS = new Set([...LAYER_DEFS.map((l) => l.id), 'enforcement']);

function parseArgs(argv) {
  const opts = {
    root: process.cwd(),
    layers: [],
    project: '',
    stack: '',
    out: 'docs/CODE_STANDARD.md',
    dryRun: false,
    check: false,
    force: false,
  };
  for (const a of argv) {
    if (a.startsWith('--root=')) opts.root = path.resolve(a.slice(7));
    else if (a.startsWith('--layers=')) {
      opts.layers = a.slice(9).split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
    } else if (a.startsWith('--project=')) opts.project = a.slice(10).trim();
    else if (a.startsWith('--stack=')) opts.stack = a.slice(8).trim();
    else if (a.startsWith('--out=')) opts.out = a.slice(6).trim();
    else if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--check') opts.check = true;
    else if (a === '--force') opts.force = true;
    else if (a === '--help' || a === '-h') {
      console.log('Usage: build-code-standard.mjs --layers=<csv> [--project=<name>] [--stack=<label>] [--out=docs/CODE_STANDARD.md] [--root=<dir>] [--dry-run] [--check] [--force]');
      process.exit(0);
    }
  }
  return opts;
}

function fail(msg) {
  console.error(`build-code-standard: ${msg}`);
  process.exit(1);
}

function sanitizeLinks(markdown) {
  // Rewrite skill-internal links so target repo docs pass appctl check links with zero broken links.
  return markdown.replace(
    /\[([^\]]+)\]\(((?:code-standard-[^)]+|security-and-privacy\.md[^)]*|domain-edge-cases\.md[^)]*|\.\.\/\.\.\/app-[a-z-]+\/[^)]+))\)/g,
    (_, label, target) => {
      if (target.startsWith('code-standard-template.md#4-global-rules-all-files')) {
        return '[Section 4: Global Rules](#4-global-rules-all-files)';
      }
      return label.replace(/code-standard-[a-z-]+\.md/g, 'Section 4/8');
    },
  );
}

function extractModuleBody(filePath, headingShift = 2) {
  const raw = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
  const lines = raw.split('\n');
  const out = [];
  let inFence = false;
  let skippingToc = false;
  let passedIntro = false;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (/^```/.test(line.trim())) {
      inFence = !inFence;
      out.push(line);
      continue;
    }
    if (!inFence) {
      if (!passedIntro && /^#\s+/.test(line)) continue;
      if (/^##\s+Contents\b/i.test(line)) { skippingToc = true; continue; }
      if (skippingToc) {
        if (/^---\s*$/.test(line.trim()) || /^##\s+/.test(line)) {
          skippingToc = false;
          if (/^---\s*$/.test(line.trim())) continue;
        } else {
          continue;
        }
      }
      const hm = line.match(/^(#{2,5})\s+(.*)$/);
      if (hm) {
        passedIntro = true;
        const level = Math.min(6, hm[1].length + headingShift);
        out.push(`${'#'.repeat(level)} ${hm[2]}`);
        continue;
      }
    }
    out.push(line);
  }
  return sanitizeLinks(out.join('\n').trim());
}

function buildDocument(opts) {
  const activeSet = new Set(opts.layers);
  const templatePath = path.join(REFS_DIR, 'code-standard-template.md');
  if (!fs.existsSync(templatePath)) fail(`template missing: ${templatePath}`);

  const today = new Date().toISOString().slice(0, 10);
  const project = opts.project || path.basename(opts.root);
  const stack = opts.stack || opts.layers.join(', ');

  let tpl = fs.readFileSync(templatePath, 'utf8').replace(/\r\n/g, '\n');
  tpl = tpl
    .replace(/^# Code Standard Template \(`docs\/CODE_STANDARD\.md`\)\s*\n[\s\S]*?(?=\n## Contents)/, `# Code Standard — ${project}\n`)
    .replace(/Include this header block at the top of the target app's `docs\/CODE_STANDARD\.md`:\s*\n\n/, '')
    .replace(/<YYYY-MM-DD>/g, today)
    .replace(/<app>/g, project)
    .replace(/<profile>/g, stack)
    .replace(/`(\[[^\]]+\]\(ARCHITECTURE\.md#[^)]+\))`/g, '$1')
    .replace(/^- \[Header Metadata & Legend\]\(#header-metadata--legend\)\n/m, '')
    .replace(/## Header Metadata & Legend\s*\n\n/, '');

  const layerSections = LAYER_DEFS.map((def) => {
    if (!activeSet.has(def.id)) {
      return `### ${def.label}\n\nN/A - not in active layers.`;
    }
    const modPath = path.join(REFS_DIR, def.file);
    if (!fs.existsSync(modPath)) fail(`module missing: ${modPath}`);
    return `### ${def.label}\n\n${extractModuleBody(modPath, 2)}`;
  }).join('\n\n');

  tpl = tpl.replace(
    /## 6\. Active Layer Standards[\s\S]*?(?=\n---\n\n## 7\. Cross-Cutting Rules)/,
    `## 6. Active Layer Standards\n\n${layerSections}\n`,
  );

  let enforcementContent = 'N/A - enforcement layer not selected; wire CI checks for every `[enforced]` rule before Wave 0.';
  if (activeSet.has('enforcement')) {
    const enfPath = path.join(REFS_DIR, 'code-standard-enforcement.md');
    if (!fs.existsSync(enfPath)) fail(`module missing: ${enfPath}`);
    enforcementContent = extractModuleBody(enfPath, 1);
  }
  tpl = tpl.replace(
    /## 8\. Enforcement Matrix[\s\S]*?(?=\n---\n\n## 9\. Items to Verify During Scaffolding)/,
    `## 8. Enforcement Matrix\n\n${enforcementContent}\n`,
  );

  tpl = tpl.replace(
    /## 10\. Out of Scope[\s\S]*$/,
    [
      '## 10. Out of Scope',
      '',
      '- Security, threat modeling, privacy, zero-downtime migrations, and AI safety caps (see `docs/ARCHITECTURE.md`).',
      '- PWA/offline updates, email deliverability, billing/subscriptions, SEO, i18n/RTL, and store readiness.',
      '- Git branch/commit safety and day-to-day agent workflow (see `AGENTS.md`).',
      '',
    ].join('\n'),
  );

  return sanitizeLinks(tpl).replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
}

function runCheck(outPath, opts) {
  const problems = [];
  if (!fs.existsSync(outPath)) {
    problems.push(`missing output: ${opts.out}`);
  } else {
    const text = fs.readFileSync(outPath, 'utf8');
    if (/<YYYY-MM-DD>|<app>|<profile>/.test(text)) {
      problems.push('unreplaced header placeholder (<YYYY-MM-DD>/<app>/<profile>)');
    }
    const activeSet = new Set(opts.layers);
    for (const def of LAYER_DEFS) {
      if (activeSet.has(def.id) && !text.includes(`### ${def.label}`)) {
        problems.push(`missing active layer section: ### ${def.label}`);
      }
    }
    if (activeSet.has('enforcement') && !text.includes('## 8. Enforcement Matrix')) {
      problems.push('missing section: ## 8. Enforcement Matrix');
    }
    if (/code-standard-[a-z-]+\.md|\.\.\/\.\.\/app-execute/.test(text)) {
      problems.push('contains unrewritten skill-relative link');
    }
  }
  if (problems.length) {
    for (const p of problems) console.error(`build-code-standard: ${p}`);
    process.exit(1);
  }
  console.log(`code standard ok (${opts.out})`);
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts.layers.length) fail('provide --layers=<csv> (e.g. frontend,backend,database,testing,enforcement)');
  for (const layer of opts.layers) {
    if (!VALID_LAYERS.has(layer)) fail(`unknown layer "${layer}" (valid: ${[...VALID_LAYERS].join(', ')})`);
  }
  const architecturePath = path.join(opts.root, 'docs', 'ARCHITECTURE.md');
  if (!fs.existsSync(architecturePath) || !fs.statSync(architecturePath).isFile()) {
    fail('missing docs/ARCHITECTURE.md; draft architecture before assembling or checking the code standard');
  }
  const outPath = path.resolve(opts.root, opts.out);
  if (opts.check) {
    runCheck(outPath, opts);
    return;
  }
  const content = buildDocument(opts);
  if (opts.dryRun) {
    console.log(`[dry-run] would write ${opts.out} (${Buffer.byteLength(content, 'utf8')} bytes, layers=${opts.layers.join(',')})`);
    return;
  }
  if (fs.existsSync(outPath) && !opts.force) {
    fail(`${opts.out} already exists; refusing to overwrite without --force (preserve brownfield conventions)`);
  }
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, content, 'utf8');
  console.log(`wrote ${opts.out} (${Buffer.byteLength(content, 'utf8')} bytes, layers=${opts.layers.join(',')})`);
}

main();
