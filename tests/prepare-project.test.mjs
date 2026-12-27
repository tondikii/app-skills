import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const prepareScript = path.resolve(here, '..', 'skills', 'app-prepare', 'scripts', 'prepare-project.mjs');
const appctl = path.resolve(here, '..', 'skills', 'app-workflow', 'scripts', 'appctl.mjs');

test('explicit target refreshes prep adapters for the same project', (t) => {
  const dir = mkDir();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.cpSync(path.join(here, '../bench/fixtures/quality-ui-handoff'), dir, { recursive: true });
  const instructions = path.join(dir, 'AGENTS.md');
  const original = Buffer.from('# Local repository instructions\n');
  fs.writeFileSync(instructions, original);

  function run(script, ...args) {
    const result = spawnSync(process.execPath, [script, `--root=${dir}`, ...args], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr || result.stdout);
    return JSON.parse(result.stdout);
  }

  const codexAdapter = path.join(dir, '.codex/agents/ui-designer.toml');
  run(prepareScript, '--harness=antigravity', '--apply', '--json');
  assert.equal(run(appctl, 'inspect', '--json').prepare.status, 'current');
  assert.equal(fs.existsSync(codexAdapter), false);
  run(prepareScript, '--harness=codex', '--apply', '--json');
  assert.ok(fs.existsSync(codexAdapter));
  assert.equal(run(appctl, 'inspect', '--json').prepare.status, 'current');
  assert.deepEqual(fs.readFileSync(instructions), original);
});

function mkDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'prepare-proj-'));
}

test('prepare-project reuses local skills, writes manifest with matching fingerprint, records deferred gaps, and --apply installs kit + lean roster', (t) => {
  const dir = mkDir();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

  fs.mkdirSync(path.join(dir, '.agents', 'skills', 'custom-a'), { recursive: true });
  fs.writeFileSync(
    path.join(dir, '.agents', 'skills', 'custom-a', 'SKILL.md'),
    '---\nname: custom-a\ndescription: Use when working on custom domain rules in this repo.\n---\n# Custom A\n',
  );
  fs.mkdirSync(path.join(dir, 'docs'), { recursive: true });
  fs.writeFileSync(
    path.join(dir, 'docs', 'ARCHITECTURE.md'),
    '# Architecture\n## 2. Tech Stack\nNext.js, Postgres, Better Auth, Tailwind CSS\n## 6. Folder Structure\n`src/app/`\n',
  );
  fs.writeFileSync(
    path.join(dir, 'docs', 'FLOWS.md'),
    '# Flows\n| SCR-01 | Login | auth |\n',
  );
  fs.writeFileSync(
    path.join(dir, 'package.json'),
    JSON.stringify({ name: 'demo', dependencies: { next: '15.0.0', react: '19.0.0' }, devDependencies: { '@playwright/test': '1.50.0' } }),
  );
  spawnSync(process.execPath, [appctl, `--root=${dir}`, 'bootstrap', '--track=full'], { encoding: 'utf8' });

  const inspBefore = JSON.parse(spawnSync(process.execPath, [appctl, `--root=${dir}`, 'inspect', '--json'], { encoding: 'utf8' }).stdout);

  const res = spawnSync(process.execPath, [
    prepareScript,
    `--root=${dir}`,
    '--harness=codex',
    '--apply',
    '--json',
  ], { encoding: 'utf8' });
  assert.equal(res.status, 0, res.stderr || res.stdout);
  const out = JSON.parse(res.stdout);

  assert.equal(out.manifest.version, 1);
  assert.equal(out.manifest.inputs_fingerprint, inspBefore.prepare.inputs_fingerprint);
  assert.ok(out.manifest.skills.some((s) => s.name === 'custom-a' && s.tier === 'project'), 'expected custom-a reused');
  for (const kit of ['app-debugging', 'app-review', 'app-verification', 'project-design-system', 'ui-prototype-craft']) {
    assert.ok(out.manifest.skills.some((s) => s.name === kit && s.tier === 'kit'), `expected kit skill ${kit}`);
    assert.ok(fs.existsSync(path.join(dir, '.agents', 'skills', kit, 'SKILL.md')), `expected installed ${kit}`);
  }
  const craftEntry = out.manifest.skills.find((s) => s.name === 'ui-prototype-craft');
  assert.deepEqual(craftEntry.phases, ['design', 'review']);
  assert.ok(out.manifest.gaps.length > 0, 'expected deferred Tier 2/3 externals recorded in gaps[]');
  assert.ok(out.manifest.gaps.every((g) => g.reason && g.fallback), 'every gap needs reason and fallback');
  assert.ok(Array.isArray(out.essential_candidates) && out.essential_candidates.length <= 3, 'essential_candidates <= 3');
  assert.ok(out.roles.includes('implementer') && out.roles.includes('reviewer') && out.roles.includes('debugger') && out.roles.includes('e2e-qa') && out.roles.includes('ui-designer'));
  assert.ok(out.custom_roles_to_author.includes('security-auditor'), 'auth risk should flag security-auditor');
  assert.ok(fs.existsSync(path.join(dir, '.agents', 'subagents', 'ROSTER.md')));
  assert.ok(fs.existsSync(path.join(dir, '.codex', 'agents', 'reviewer.toml')));
  assert.ok(fs.existsSync(path.join(dir, '.codex', 'agents', 'ui-designer.toml')));

  // Bootstrap AGENTS.md created & passes appctl checks
  assert.equal(out.bootstrap_agents, 'created');
  const agentsMd = fs.readFileSync(path.join(dir, 'AGENTS.md'), 'utf8');
  assert.match(agentsMd, /<!-- app-skills:bootstrap-agents -->/);
  assert.ok(agentsMd.split('\n').length <= 100);
  assert.doesNotMatch(agentsMd, /DESIGN\.md|docs\/tasks\/INDEX\.md/);
  const checkAgents = spawnSync(process.execPath, [appctl, `--root=${dir}`, 'check', 'agents'], { encoding: 'utf8' });
  assert.equal(checkAgents.status, 0, checkAgents.stderr || checkAgents.stdout);
  const checkLinks = spawnSync(process.execPath, [appctl, `--root=${dir}`, 'check', 'links'], { encoding: 'utf8' });
  assert.equal(checkLinks.status, 0, checkLinks.stderr || checkLinks.stdout);

  // appctl inspect --json now sees prepare.status === 'current'
  const inspAfter = JSON.parse(spawnSync(process.execPath, [appctl, `--root=${dir}`, 'inspect', '--json'], { encoding: 'utf8' }).stdout);
  assert.equal(inspAfter.prepare.status, 'current');
});

test('prepare-project --dry-run writes nothing and selects empty roster for tiny headless CLI', (t) => {
  const dir = mkDir();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: 'tiny-cli', bin: { tiny: 'bin/index.js' } }));
  fs.mkdirSync(path.join(dir, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'docs', 'ARCHITECTURE.md'), '# Architecture\nHeadless CLI tool, zero network, no DB, no UI.\n');
  spawnSync(process.execPath, [appctl, `--root=${dir}`, 'bootstrap', '--track=full'], { encoding: 'utf8' });
  spawnSync(process.execPath, [appctl, `--root=${dir}`, 'transition', '--archetype=cli-api', '--has-ui=false', '--has-backend=false'], { encoding: 'utf8' });

  const res = spawnSync(process.execPath, [
    prepareScript,
    `--root=${dir}`,
    '--harness=antigravity',
    '--dry-run',
    '--json',
  ], { encoding: 'utf8' });
  assert.equal(res.status, 0, res.stderr || res.stdout);
  const out = JSON.parse(res.stdout);
  assert.equal(out.inputs.has_ui, false);
  assert.equal(out.kit_skills.includes('ui-prototype-craft'), false);
  assert.equal(out.roles.includes('ui-designer'), false);
  assert.deepEqual(out.roles, []);
  assert.equal(fs.existsSync(path.join(dir, '.agents', 'skills-manifest.json')), false);
  assert.equal(fs.existsSync(path.join(dir, 'AGENTS.md')), false);
});

test('prepare-project bootstrap AGENTS.md omits missing docs on minimal repo and preserves brownfield AGENTS.md', (t) => {
  const minDir = mkDir();
  const brownDir = mkDir();
  t.after(() => {
    fs.rmSync(minDir, { recursive: true, force: true });
    fs.rmSync(brownDir, { recursive: true, force: true });
  });

  // Minimal greenfield repo: only docs/FLOWS.md exists
  fs.mkdirSync(path.join(minDir, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(minDir, 'docs', 'FLOWS.md'), '# Flows\n| SCR-01 | Home |\n');
  spawnSync(process.execPath, [appctl, `--root=${minDir}`, 'bootstrap', '--track=full'], { encoding: 'utf8' });

  const minRes = spawnSync(process.execPath, [prepareScript, `--root=${minDir}`, '--harness=antigravity', '--apply', '--json'], { encoding: 'utf8' });
  assert.equal(minRes.status, 0, minRes.stderr || minRes.stdout);
  const minOut = JSON.parse(minRes.stdout);
  assert.equal(minOut.bootstrap_agents, 'created');
  const minAgents = fs.readFileSync(path.join(minDir, 'AGENTS.md'), 'utf8');
  assert.match(minAgents, /docs\/FLOWS\.md/);
  assert.doesNotMatch(minAgents, /docs\/PRD\.md|docs\/SPEC\.md|docs\/CODE_STANDARD\.md/);
  assert.equal(spawnSync(process.execPath, [appctl, `--root=${minDir}`, 'check', 'agents'], { encoding: 'utf8' }).status, 0);
  assert.equal(spawnSync(process.execPath, [appctl, `--root=${minDir}`, 'check', 'links'], { encoding: 'utf8' }).status, 0);

  // Brownfield repo: pre-existing AGENTS.md must be untouched byte-for-byte
  const existing = '# Existing Repo Rules\nKeep me exactly as I am.\n';
  fs.writeFileSync(path.join(brownDir, 'AGENTS.md'), existing);
  fs.mkdirSync(path.join(brownDir, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(brownDir, 'docs', 'FLOWS.md'), '# Flows\n| SCR-01 | Home |\n');
  spawnSync(process.execPath, [appctl, `--root=${brownDir}`, 'bootstrap', '--track=full'], { encoding: 'utf8' });

  const brownRes = spawnSync(process.execPath, [prepareScript, `--root=${brownDir}`, '--harness=antigravity', '--apply', '--json'], { encoding: 'utf8' });
  assert.equal(brownRes.status, 0, brownRes.stderr || brownRes.stdout);
  const brownOut = JSON.parse(brownRes.stdout);
  assert.equal(brownOut.bootstrap_agents, 'preserved');
  assert.equal(fs.readFileSync(path.join(brownDir, 'AGENTS.md'), 'utf8'), existing);
});
