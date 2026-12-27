import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const installer = path.resolve(here, '..', 'skills', 'app-plan', 'scripts', 'install-project-kit.mjs');

test('installed skills resolve bundled references, helpers, and adapters outside the checkout', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-package-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const project = path.join(dir, 'project with spaces');
  const bundle = path.join(dir, 'installed skills');
  const root = path.resolve(here, '..');
  fs.mkdirSync(project);
  for (const group of ['skills']) fs.cpSync(path.join(root, group), bundle, { recursive: true });
  const run = (file, ...args) => spawnSync(process.execPath, [file, ...args], { cwd: project, encoding: 'utf8' });
  const installed = run(path.join(bundle, 'app-plan/scripts/install-project-kit.mjs'), '--harness=all');
  assert.equal(installed.status, 0, installed.stderr);
  fs.mkdirSync(path.join(project, '.agents', 'bin'), { recursive: true });
  fs.copyFileSync(path.join(bundle, 'app-workflow/scripts/appctl.mjs'), path.join(project, '.agents/bin/appctl.mjs'));
  fs.copyFileSync(path.join(bundle, 'app-workflow/scripts/session-start.mjs'), path.join(project, '.agents/bin/session-start.mjs'));

  function gfmSlug(heading) {
    return heading.replace(/<[^>]+>/g, '').replace(/`([^`]*)`/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_~]/g, '').trim().toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s/g, '-');
  }
  function getAnchors(file) {
    const slugs = new Set();
    const counts = new Map();
    let inFence = false;
    for (const line of fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\n')) {
      if (/^```/.test(line.trim())) { inFence = !inFence; continue; }
      if (inFence) continue;
      const m = line.match(/^#{1,6}\s+(.+?)(?:\s+#+)?\s*$/);
      if (!m) continue;
      const base = gfmSlug(m[1]);
      if (!base) continue;
      const n = counts.get(base) || 0;
      counts.set(base, n + 1);
      slugs.add(n === 0 ? base : `${base}-${n}`);
    }
    return slugs;
  }
  function checkLinks(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const file = path.join(directory, entry.name);
      if (entry.isDirectory()) checkLinks(file);
      if (!entry.name.endsWith('.md')) continue;
      const text = fs.readFileSync(file, 'utf8').replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]+`/g, '');
      for (const [, rawTarget] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
        if (/^(?:https?:|mailto:|data:)/i.test(rawTarget)) continue;
        const hashIdx = rawTarget.indexOf('#');
        const dest = hashIdx >= 0 ? rawTarget.slice(0, hashIdx) : rawTarget;
        const anchor = hashIdx >= 0 ? rawTarget.slice(hashIdx + 1).toLowerCase() : '';
        const resolved = dest ? path.resolve(path.dirname(file), dest) : file;
        assert.ok(fs.existsSync(resolved), `${file}: ${rawTarget}`);
        if (anchor && resolved.endsWith('.md')) {
          assert.ok(getAnchors(resolved).has(anchor), `${file}: broken anchor ${rawTarget}`);
        }
      }
    }
  }
  checkLinks(bundle);

  const appctl = path.join(project, '.agents/bin/appctl.mjs');
  const hook = path.join(project, '.agents/bin/session-start.mjs');
  assert.equal(run(appctl, 'bootstrap').status, 0);
  assert.equal(run(appctl, 'check', 'state').status, 0);
  for (const harness of ['antigravity', 'claude', 'plain']) {
    const result = run(hook, `--harness=${harness}`);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /next: app-define/);
  }

  const printed = run(path.join(bundle, 'app-plan/scripts/install-project-kit.mjs'), '--harness=opencode', '--print-hooks');
  assert.equal(printed.status, 0, printed.stderr);
  const pluginSrc = printed.stdout.split('## OpenCode (.opencode/plugins/app-skills-session.mjs)\n')[1];
  assert.ok(pluginSrc, 'missing OpenCode plugin snippet');
  const pluginFile = path.join(project, '.opencode/plugins/app-skills-session.mjs');
  fs.mkdirSync(path.dirname(pluginFile), { recursive: true });
  fs.writeFileSync(pluginFile, pluginSrc + '\n');
  const url = pathToFileURL(pluginFile);
  const { AppSkillsSessionPlugin } = await import(url.href);
  const adapter = await AppSkillsSessionPlugin({ directory: project });
  const transform = adapter['experimental.chat.system.transform'];
  const input = { sessionID: 'same-session' };
  const before = { system: [] };
  await transform(input, before);
  assert.match(before.system[0], /next: app-define/);
  const stateFile = path.join(project, '.agents/workflow-state.json');
  const state = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
  state.track = 'quick';
  fs.writeFileSync(stateFile, JSON.stringify(state));
  const after = { system: [] };
  await transform(input, after);
  assert.match(after.system[0], /next: app-execute \(task mode\)/);
});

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
  for (const s of ['app-debugging', 'app-verification', 'app-review', 'project-design-system', 'ui-prototype-craft']) {
    const source = fs.readFileSync(path.join(here, '../skills/app-plan/assets/project-kit/skills', s, 'SKILL.md'));
    for (const target of ['.agents', '.claude']) {
      assert.deepEqual(fs.readFileSync(path.join(dir, target, 'skills', s, 'SKILL.md')), source, `${target}: ${s}`);
    }
  }
  assert.ok(fs.existsSync(path.join(dir, '.agents', 'subagents', 'ROSTER.md')));
  assert.equal(fs.readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8').trim(), '@AGENTS.md');

  // Claude agents: valid frontmatter
  for (const role of ['implementer', 'reviewer', 'e2e-qa', 'debugger', 'ui-designer']) {
    const md = fs.readFileSync(path.join(dir, '.claude', 'agents', `${role}.md`), 'utf8');
    assert.match(md, /^---\nname: .+\ndescription: .+\ntools: .+\n---\n/s, `invalid claude frontmatter for ${role}`);
  }
  assert.doesNotMatch(fs.readFileSync(path.join(dir, '.claude', 'agents', 'reviewer.md'), 'utf8'), /tools:.*Write/);
  assert.match(fs.readFileSync(path.join(dir, '.claude', 'agents', 'ui-designer.md'), 'utf8'), /tools:.*Write/);

  // Codex agents: valid TOML key/value structure + JSON-escaped strings
  for (const role of ['implementer', 'reviewer', 'e2e-qa', 'debugger', 'ui-designer']) {
    const toml = fs.readFileSync(path.join(dir, '.codex', 'agents', `${role}.toml`), 'utf8');
    for (const line of toml.trim().split('\n')) {
      const m = line.match(/^([a-z_]+) = (".*")$/);
      assert.ok(m, `invalid TOML line in ${role}.toml: ${line}`);
      assert.doesNotThrow(() => JSON.parse(m[2]), `invalid TOML string escape in ${role}.toml`);
    }
  }
  assert.match(fs.readFileSync(path.join(dir, '.codex', 'agents', 'reviewer.toml'), 'utf8'), /sandbox_mode = "read-only"/);
  assert.doesNotMatch(fs.readFileSync(path.join(dir, '.codex', 'agents', 'ui-designer.toml'), 'utf8'), /sandbox_mode = "read-only"/);

  // OpenCode agents: valid V2 frontmatter with mode: subagent and permissions list for read-only
  for (const role of ['implementer', 'reviewer', 'e2e-qa', 'debugger', 'ui-designer']) {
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
