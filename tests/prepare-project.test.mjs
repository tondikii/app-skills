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
  for (const kit of ['app-debugging', 'app-review', 'app-verification', 'project-design-system']) {
    assert.ok(out.manifest.skills.some((s) => s.name === kit && s.tier === 'kit'), `expected kit skill ${kit}`);
    assert.ok(fs.existsSync(path.join(dir, '.agents', 'skills', kit, 'SKILL.md')), `expected installed ${kit}`);
  }
  assert.ok(out.manifest.gaps.length > 0, 'expected deferred Tier 2/3 externals recorded in gaps[]');
  assert.ok(out.manifest.gaps.every((g) => g.reason && g.fallback), 'every gap needs reason and fallback');
  assert.ok(Array.isArray(out.essential_candidates) && out.essential_candidates.length <= 3, 'essential_candidates <= 3');
  assert.ok(out.roles.includes('implementer') && out.roles.includes('reviewer') && out.roles.includes('debugger') && out.roles.includes('e2e-qa'));
  assert.ok(out.custom_roles_to_author.includes('security-auditor'), 'auth risk should flag security-auditor');
  assert.ok(fs.existsSync(path.join(dir, '.agents', 'subagents', 'ROSTER.md')));
  assert.ok(fs.existsSync(path.join(dir, '.codex', 'agents', 'reviewer.toml')));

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
  assert.deepEqual(out.roles, []);
  assert.equal(fs.existsSync(path.join(dir, '.agents', 'skills-manifest.json')), false);
});
