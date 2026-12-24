import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const installer = path.resolve(here, '..', 'skills', 'app-plan', 'scripts', 'install-project-kit.mjs');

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

  // OpenCode agents: valid frontmatter with mode: subagent
  for (const role of ['implementer', 'reviewer', 'e2e-qa', 'debugger']) {
    const md = fs.readFileSync(path.join(dir, '.opencode', 'agents', `${role}.md`), 'utf8');
    assert.match(md, /^---\ndescription: .+\nmode: subagent\n/s, `invalid opencode frontmatter for ${role}`);
  }
  assert.match(fs.readFileSync(path.join(dir, '.opencode', 'agents', 'reviewer.md'), 'utf8'), /write: false/);
});

test('install-project-kit --dry-run writes nothing', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-dry-'));
  const r = spawnSync(process.execPath, [installer, `--target=${dir}`, '--harness=all', '--dry-run'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /\[dry-run\]/);
  assert.deepEqual(fs.readdirSync(dir), []);
});
