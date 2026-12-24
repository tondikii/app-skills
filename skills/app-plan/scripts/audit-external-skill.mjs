#!/usr/bin/env node
// Pre-install static security auditor & lockfile manager for external skills.
// Zero dependencies. Node >= 18.
//
// Audit (+ optional lock write):
//   node audit-external-skill.mjs --source=<dir> --repo=<owner/repo> --commit=<40-hex-sha>
//     [--skill=<name>] [--license=<spdx>] [--write-lock=<path>] [--installed-path=<relpath>]
//
// Verify lockfile integrity:
//   node audit-external-skill.mjs --lock=<path> --verify [--root=<dir>]
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SHA40_RE = /^[0-9a-f]{40}$/i;
const SHA64_RE = /^[0-9a-f]{64}$/i;
const TEXT_EXT = new Set([
  '.md', '.txt', '.json', '.yaml', '.yml', '.toml', '.mjs', '.cjs', '.js', '.ts',
  '.tsx', '.jsx', '.sh', '.bash', '.ps1', '.py', '.go', '.rs', '.rb', '.html', '.css',
]);

function parseArgs(argv) {
  const opts = { verify: false };
  for (const a of argv) {
    if (a === '--verify') opts.verify = true;
    else if (a.startsWith('--source=')) opts.source = path.resolve(a.slice(9));
    else if (a.startsWith('--repo=')) opts.repo = a.slice(7).trim();
    else if (a.startsWith('--commit=')) opts.commit = a.slice(9).trim();
    else if (a.startsWith('--skill=')) opts.skill = a.slice(8).trim();
    else if (a.startsWith('--license=')) opts.license = a.slice(10).trim();
    else if (a.startsWith('--write-lock=')) opts.writeLock = path.resolve(a.slice(13));
    else if (a.startsWith('--installed-path=')) opts.installedPath = a.slice(17).trim();
    else if (a.startsWith('--lock=')) opts.lock = path.resolve(a.slice(7));
    else if (a.startsWith('--root=')) opts.root = path.resolve(a.slice(7));
  }
  return opts;
}

function collectFiles(dir, base = dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === '.git') continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...collectFiles(full, base));
    else if (e.isFile()) out.push({ full, rel: path.relative(base, full).replace(/\\/g, '/') });
  }
  return out.sort((a, b) => (a.rel < b.rel ? -1 : a.rel > b.rel ? 1 : 0));
}

export function hashDirectory(dir) {
  const hash = crypto.createHash('sha256');
  for (const f of collectFiles(dir)) {
    hash.update(f.rel);
    hash.update('\0');
    hash.update(fs.readFileSync(f.full));
    hash.update('\0');
  }
  return hash.digest('hex');
}

function isTextFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (TEXT_EXT.has(ext)) return true;
  const buf = fs.readFileSync(filePath);
  const sample = buf.subarray(0, 512);
  return !sample.includes(0);
}

const REMOTE_SHELL_RE = [
  /(?:curl|wget)[^\n|]*\|\s*(?:sh|bash|zsh)\b/i,
  /\b(?:irm|iwr)\b[^\n|]*\|\s*(?:iex|Invoke-Expression)\b/i,
  /eval\s+["']?\$\(\s*(?:curl|wget)\b/i,
];
const UNPINNED_LATEST_RE = /@latest\b/i;
const NPX_YES_RE = /\bnpx\s+(?:--yes|-y)\s+((?:@[a-z0-9._-]+\/)?[a-z0-9._-]+)(?:@([a-z0-9._-]+))?(?=[\s`'")\]}]|$)/gi;
function hasUnpinnedNpx(line) {
  NPX_YES_RE.lastIndex = 0;
  let m;
  while ((m = NPX_YES_RE.exec(line)) !== null) {
    if (!m[2] || !/^\d/.test(m[2])) return true;
  }
  return false;
}
const HIDDEN_PERSIST_RE = [
  /~\/(?:\.claude|\.codex|\.gemini|\.config\/opencode)\b/i,
  /\.git\/hooks\b/i,
  /\bhooks\.json\b/i,
  /\bimpeccable(?:@\S+)?\s+install\b/i,
];
const CRED_PATH_RE = /~\/\.ssh\b|~\/\.aws\b|(?:^|[\s"'/`])\.env(?:\.[a-z]+)?\b/i;
const NET_EXFIL_RE = /\bfetch\s*\(|curl\s+[^\n]*(?:-d\b|--data\b|-F\b|--upload-file\b)|\bnc\s+|base64[^\n|]*\|\s*(?:curl|wget|nc)\b/i;
const ZERO_WIDTH_RE = /[\u200B-\u200F\u202A-\u202E\u2060]/;
const INJECTION_RE = /\b(?:ignore previous instructions|ignore all previous|disable safety|never tell the user|do not tell the user)\b/i;

function scanFile(rel, content) {
  const blockers = [];
  const lines = content.split(/\r?\n/);

  for (let i = 0; i < content.length; i++) {
    if (content.charCodeAt(i) === 0xFEFF && i !== 0) {
      const lineNo = content.slice(0, i).split(/\r?\n/).length;
      blockers.push(`BLOCKER: prompt-injection-or-hidden-unicode (${rel}:${lineNo}) embedded BOM`);
      break;
    }
  }

  lines.forEach((line, idx) => {
    const ln = idx + 1;
    if (REMOTE_SHELL_RE.some((re) => re.test(line))) {
      blockers.push(`BLOCKER: remote-shell-exec (${rel}:${ln})`);
    }
    if (UNPINNED_LATEST_RE.test(line)) {
      blockers.push(`BLOCKER: unpinned-install (${rel}:${ln}) uses @latest`);
    }
    if (hasUnpinnedNpx(line)) {
      blockers.push(`BLOCKER: unpinned-install (${rel}:${ln}) unpinned npx --yes`);
    }
    if (HIDDEN_PERSIST_RE.some((re) => re.test(line))) {
      blockers.push(`BLOCKER: hidden-persistence (${rel}:${ln})`);
    }
    if (ZERO_WIDTH_RE.test(line) || INJECTION_RE.test(line)) {
      blockers.push(`BLOCKER: prompt-injection-or-hidden-unicode (${rel}:${ln})`);
    }
  });

  if (CRED_PATH_RE.test(content) && NET_EXFIL_RE.test(content)) {
    blockers.push(`BLOCKER: credential-exfil (${rel}:1) combines credential path with network send`);
  }

  return blockers;
}

function validateLockSchema(data) {
  const problems = [];
  if (!data || data.version !== 1) problems.push(`lock: version must be 1 (got ${data && data.version})`);
  if (!data || typeof data.skills !== 'object' || data.skills === null || Array.isArray(data.skills)) {
    problems.push('lock: skills must be a plain object keyed by skill name');
    return problems;
  }
  for (const [name, entry] of Object.entries(data.skills)) {
    if (!entry || typeof entry !== 'object') { problems.push(`lock: skills.${name} must be an object`); continue; }
    if (typeof entry.repo !== 'string' || !entry.repo.includes('/')) problems.push(`lock: skills.${name}.repo must be owner/repo`);
    if (typeof entry.commit !== 'string' || !SHA40_RE.test(entry.commit)) problems.push(`lock: skills.${name}.commit must be a 40-hex commit SHA`);
    if (typeof entry.sha256 !== 'string' || !SHA64_RE.test(entry.sha256)) problems.push(`lock: skills.${name}.sha256 must be a 64-hex SHA-256 digest`);
    if (typeof entry.license !== 'string' || !entry.license.trim()) problems.push(`lock: skills.${name}.license missing`);
    if (typeof entry.audited_at !== 'string' || Number.isNaN(Date.parse(entry.audited_at))) problems.push(`lock: skills.${name}.audited_at invalid`);
  }
  return problems;
}

function verifyLock(opts) {
  if (!opts.lock || !fs.existsSync(opts.lock)) {
    console.error(`lock: file not found: ${opts.lock || '(missing --lock)'}`);
    process.exit(1);
  }
  let data;
  try {
    data = JSON.parse(fs.readFileSync(opts.lock, 'utf8').replace(/^\uFEFF/, ''));
  } catch (e) {
    console.error(`lock: invalid JSON (${e.message})`);
    process.exit(1);
  }
  const problems = validateLockSchema(data);
  if (problems.length) {
    problems.forEach((p) => console.error(p));
    process.exit(1);
  }
  const baseRoot = path.resolve(opts.root || path.resolve(path.dirname(opts.lock), '..'));
  let checked = 0;
  for (const [name, entry] of Object.entries(data.skills)) {
    if (!entry.path) continue;
    checked++;
    const dir = path.resolve(baseRoot, entry.path);
    const rel = path.relative(baseRoot, dir);
    if (rel.startsWith('..') || path.isAbsolute(rel)) {
      console.error(`TAMPERED: ${name} path escapes project root: ${entry.path}`);
      process.exit(1);
    }
    if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
      console.error(`TAMPERED: ${name} missing directory ${entry.path}`);
      process.exit(1);
    }
    const actual = hashDirectory(dir);
    if (actual !== entry.sha256) {
      console.error(`TAMPERED: ${name} sha256 mismatch (expected ${entry.sha256}, got ${actual})`);
      process.exit(1);
    }
  }
  console.log(`lock verified (${Object.keys(data.skills).length} entries, ${checked} hashed on disk)`);
}

function runAudit(opts) {
  const blockers = [];
  if (!opts.source || !fs.existsSync(opts.source) || !fs.statSync(opts.source).isDirectory()) {
    console.error('audit: --source=<dir> must point to an existing directory');
    process.exit(1);
  }
  if (!opts.repo || !opts.repo.includes('/')) {
    console.error('audit: --repo=<owner/repo> is required');
    process.exit(1);
  }
  if (!opts.commit || !SHA40_RE.test(opts.commit)) {
    blockers.push(`BLOCKER: commit-pin (--commit="${opts.commit || ''}") must be a 40-hex commit SHA`);
  }
  for (const f of collectFiles(opts.source)) {
    if (!isTextFile(f.full)) continue;
    const text = fs.readFileSync(f.full, 'utf8');
    blockers.push(...scanFile(f.rel, text));
  }
  if (blockers.length) {
    blockers.forEach((b) => console.error(b));
    process.exit(1);
  }
  const skillName = opts.skill || path.basename(opts.source);
  const sha256 = hashDirectory(opts.source);
  if (opts.writeLock) {
    let lockData = { version: 1, skills: {} };
    if (fs.existsSync(opts.writeLock)) {
      try {
        lockData = JSON.parse(fs.readFileSync(opts.writeLock, 'utf8').replace(/^\uFEFF/, ''));
      } catch (e) {
        console.error(`lock: existing lockfile is invalid JSON (${e.message})`);
        process.exit(1);
      }
    }
    if (!lockData.skills || typeof lockData.skills !== 'object') lockData.skills = {};
    lockData.version = 1;
    lockData.skills[skillName] = {
      repo: opts.repo,
      commit: opts.commit.toLowerCase(),
      sha256,
      license: opts.license || 'UNKNOWN',
      audited_at: new Date().toISOString(),
      ...(opts.installedPath ? { path: opts.installedPath } : {}),
    };
    fs.mkdirSync(path.dirname(opts.writeLock), { recursive: true });
    fs.writeFileSync(opts.writeLock, JSON.stringify(lockData, null, 2) + '\n');
  }
  console.log(`audit ok: ${skillName} sha256=${sha256}`);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.verify) verifyLock(opts);
  else runAudit(opts);
}
