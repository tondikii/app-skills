import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const installer = path.resolve(here, '..', 'skills', 'app-plan', 'scripts', 'install-project-kit.mjs');

test('selective kit refreshes active adapters and keeps custom files', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-selective-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const run = (...args) => spawnSync(process.execPath, [installer, `--target=${dir}`, '--harness=codex', ...args], {
    encoding: 'utf8',
  });
  const resolve = (rel) => path.join(dir, rel);
  const read = (rel) => fs.readFileSync(resolve(rel), 'utf8');
  const roster = '.agents/subagents/ROSTER.md';
  const role = '.agents/subagents/reviewer.md';
  const adapter = '.codex/agents/reviewer.toml';

  assert.equal(run('--skills=app-review').status, 0);
  assert.deepEqual(fs.readdirSync(resolve('.agents/skills')), ['app-review']);
  assert.equal(fs.existsSync(resolve(roster)), false);
  assert.equal(run('--roles=').status, 0);
  assert.equal(fs.existsSync(resolve('.codex/agents')), false);

  assert.equal(run('--roles=reviewer,implementer,e2e-qa').status, 0);
  assert.deepEqual(fs.readdirSync(resolve('.codex/agents')), ['e2e-qa.toml', 'implementer.toml', 'reviewer.toml']);
  fs.appendFileSync(resolve(roster), '\nLocal roster notes.\n');
  fs.appendFileSync(resolve(role), '\nReview the export contract.\n');
  const customized = '.codex/agents/e2e-qa.toml';
  fs.appendFileSync(resolve(customized), '\n# Local adapter settings\n');
  const unrelated = '.codex/agents/release.toml';
  fs.writeFileSync(resolve(unrelated), '# Local role\n');

  const preview = run('--roles=reviewer', '--dry-run');
  assert.equal(preview.status, 0, preview.stderr);
  assert.match(preview.stdout, /would remove.*implementer/);
  assert.doesNotMatch(read(adapter), /export contract/);
  assert.equal(run('--roles=reviewer').status, 0);
  assert.match(read(adapter), /export contract/);
  assert.match(read(roster), /Local roster notes/);
  assert.doesNotMatch(read(roster), /implementer|e2e-qa/);
  assert.equal(fs.existsSync(resolve('.codex/agents/implementer.toml')), false);
  assert.equal(fs.existsSync(resolve('.agents/subagents/implementer.md')), true);
  assert.match(read(customized), /Local adapter settings/);
  assert.equal(read(unrelated), '# Local role\n');
  assert.equal(run('--roles=reviewer', '--check').status, 0);
  assert.notEqual(run('--roles=../reviewer').status, 0);
});

test('install-project-kit emits valid adapters for all harnesses', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-'));
  const r = spawnSync(process.execPath, [installer, `--target=${dir}`, '--harness=all'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);

  // Canonical .agents/
  for (const s of ['app-debugging', 'app-verification', 'app-review', 'project-design-system']) {
    assert.ok(fs.existsSync(path.join(dir, '.agents', 'skills', s, 'SKILL.md')), `missing skill ${s}`);
    assert.ok(fs.existsSync(path.join(dir, '.claude', 'skills', s, 'SKILL.md')), `missing claude skill ${s}`);
  }
  assert.ok(fs.existsSync(path.join(dir, '.agents', 'subagents', 'ROSTER.md')));
  assert.equal(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8').trim(), '@AGENTS.md');

  // Claude agents: valid frontmatter
  for (const role of ['implementer', 'reviewer', 'e2e-qa', 'debugger']) {
    const md = fs.readFileSync(path.join(dir, '.claude', 'agents', `${role}.md`), 'utf8');
    assert.match(md, /^---\nname: .+\ndescription: .+\ntools: .+\n---\n/s, `invalid claude frontmatter for ${role}`);
  }
  assert.doesNotMatch(fs.readFileSync(path.join(dir, '.claude', 'agents', 'reviewer.md'), 'utf8'), /tools:.*Write/);

  // Codex agents: valid TOML key/value structure + JSON-escaped strings
  for (const role of ['implementer', 'reviewer', 'e2e-qa', 'debugger']) {
    const toml = fs.readFileSync(path.join(dir, '.codex', 'agents', `${role}.toml`), 'utf8');
    for (const line of toml.trim().split('\n')) {
      const m = line.match(/^([a-z_]+) = (".*")$/);
      assert.ok(m, `invalid TOML line in ${role}.toml: ${line}`);
      assert.doesNotThrow(() => JSON.parse(m[2]), `invalid TOML string escape in ${role}.toml`);
    }
  }
  assert.match(fs.readFileSync(path.join(dir, '.codex', 'agents', 'reviewer.toml'), 'utf8'), /sandbox_mode = "read-only"/);

  // OpenCode agents: valid V2 frontmatter with mode: subagent and permissions list for read-only
  for (const role of ['implementer', 'reviewer', 'e2e-qa', 'debugger']) {
    const md = fs.readFileSync(path.join(dir, '.opencode', 'agents', `${role}.md`), 'utf8');
    assert.match(md, /^---\ndescription: .+\nmode: subagent\n/s, `invalid opencode frontmatter for ${role}`);
  }
  const ocReviewer = fs.readFileSync(path.join(dir, '.opencode', 'agents', 'reviewer.md'), 'utf8');
  assert.match(ocReviewer, /permissions:\n  - action: edit\n    resource: "\*"\n    effect: deny/);
});

test('install-project-kit warns when existing CLAUDE.md lacks @AGENTS.md', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-warn-'));
  fs.writeFileSync(path.join(dir, 'CLAUDE.md'), '# Custom instructions\n');
  const r = spawnSync(process.execPath, [installer, `--target=${dir}`, '--harness=claude'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stderr, /CLAUDE\.md does not reference @AGENTS\.md/);
});

test('install-project-kit --dry-run writes nothing', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-dry-'));
  const r = spawnSync(process.execPath, [installer, `--target=${dir}`, '--harness=all', '--dry-run'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /\[dry-run\]/);
  assert.deepEqual(fs.readdirSync(dir), []);
});

test('install-project-kit --no-overwrite preserves local edits and --check detects drift', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-safe-'));
  const first = spawnSync(process.execPath, [installer, `--target=${dir}`, '--harness=antigravity'], { encoding: 'utf8' });
  assert.equal(first.status, 0, first.stderr);

  const okCheck = spawnSync(process.execPath, [installer, `--target=${dir}`, '--harness=antigravity', '--check'], { encoding: 'utf8' });
  assert.equal(okCheck.status, 0, okCheck.stderr);
  assert.match(okCheck.stdout, /project-kit in sync/);

  const skillFile = path.join(dir, '.agents', 'skills', 'app-review', 'SKILL.md');
  fs.writeFileSync(skillFile, '# Local custom review skill\n');

  const safe = spawnSync(process.execPath, [installer, `--target=${dir}`, '--harness=antigravity', '--no-overwrite'], { encoding: 'utf8' });
  assert.equal(safe.status, 0, safe.stderr);
  assert.match(safe.stdout, /skipped:/);
  assert.equal(fs.readFileSync(skillFile, 'utf8'), '# Local custom review skill\n');

  const driftCheck = spawnSync(process.execPath, [installer, `--target=${dir}`, '--harness=antigravity', '--check'], { encoding: 'utf8' });
  assert.notEqual(driftCheck.status, 0);
  assert.match(driftCheck.stderr, /drift: \.agents\/skills\/app-review\/SKILL\.md/);
});
