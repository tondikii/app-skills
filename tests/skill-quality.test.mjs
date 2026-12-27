import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
const skillsIn = (path) => {
  const directory = new URL(path, import.meta.url);
  return fs.readdirSync(directory).filter(name => fs.existsSync(new URL(name + '/SKILL.md', directory)));
};

test('quality cases cover exactly the shipped skill inventory', () => {
  const cases = JSON.parse(read('../bench/skill-quality/cases.json'));
  const readme = read('../bench/skill-quality/README.md');
  const shipped = [...skillsIn('../skills/'), ...skillsIn('../skills/app-plan/assets/project-kit/skills/')];
  assert.deepEqual([...new Set(cases.flatMap(entry => entry.skills))].sort(), shipped.sort());
  assert.equal(new Set(cases.map(entry => entry.id)).size, cases.length);
  for (const { id, checkpoint } of cases) {
    assert.ok(readme.split(/\r?\n/).includes('## ' + id));
    assert.ok(checkpoint.trim());
  }
});
