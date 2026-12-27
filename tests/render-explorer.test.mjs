import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const script = path.resolve(here, '..', 'skills', 'app-design', 'scripts', 'render-explorer.mjs');

function runExplorer(data, extraArgs = []) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'explorer-test-'));
  const input = path.join(dir, 'explorer-data.json');
  const out = path.join(dir, 'style-explorer.html');
  fs.writeFileSync(input, typeof data === 'string' ? data : JSON.stringify(data));
  const res = spawnSync(process.execPath, [script, `--input=${input}`, `--out=${out}`, ...extraArgs], { encoding: 'utf8' });
  const html = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '';
  return { dir, res, html, cleanup: () => fs.rmSync(dir, { recursive: true, force: true }) };
}

test('render-explorer renders style mockups, blend card, comparison table, sources, and zero external requests', () => {
  const payload = {
    project: { name: 'Pantry', summary: 'Kitchen tracker', platform: 'web' },
    styles: ['workspace', 'saas', 'studio', 'dashboard', 'editorial', 'mobile'].map((layout, i) => ({
      id: `style-${i + 1}`,
      name: `Style ${i + 1}`,
      badge: i === 0 ? 'Most Recommended' : undefined,
      score: 9.2 - i * 0.3,
      references: ['Linear', 'Notion'],
      characteristics: ['Crisp hairlines', 'High contrast'],
      pros: 'Fast scanning',
      cons: 'Dense on small screens',
      ratings: { Clarity: 'High', Warmth: 'Medium' },
      preview: { layout, bg: '#f8fafc', surface: '#ffffff', text: '#0f172a', muted: '#475569', primary: '#0f766e', accent: '#f59e0b', border: '#e2e8f0', radius: '10px', density: 'balanced' },
    })),
    blend: {
      name: 'Precision Pantry',
      subtitle: '70% Linear + 30% Notion',
      parts: [{ label: 'Linear', percent: 70, role: 'Layout & speed' }, { label: 'Notion', percent: 30, role: 'Warmth' }],
      principles: ['One focal action per view', 'Tabular numerals everywhere'],
      typography: { heading: 'Fresh Groceries', subhead: 'Expiring soon', fonts: 'Inter, system-ui' },
    },
    sources: [{ name: 'Mobbin', url: 'https://mobbin.com', use: 'Real app flows' }],
  };
  const ctx = runExplorer(payload);
  try {
    assert.equal(ctx.res.status, 0, ctx.res.stderr);
    assert.match(ctx.html, /Style Directions/);
    assert.match(ctx.html, /Color Palettes/);
    assert.match(ctx.html, /Precision Pantry/);
    assert.match(ctx.html, /70%/);
    assert.match(ctx.html, /Mobbin/);
    assert.match(ctx.html, /href="https:\/\/mobbin\.com"/);
    assert.match(ctx.html, /Style: style-1/);
    assert.match(ctx.html, /prefers-reduced-motion:\s*reduce/);
    for (const layout of ['workspace', 'saas', 'studio', 'dashboard', 'editorial', 'mobile']) {
      assert.match(ctx.html, new RegExp(`data-layout="${layout}"`));
    }
    assert.doesNotMatch(ctx.html, /<script[^>]+src=/i);
    assert.doesNotMatch(ctx.html, /<link[^>]+href="https?:/i);
    assert.doesNotMatch(ctx.html, /@import\s+/i);
  } finally {
    ctx.cleanup();
  }
});

test('render-explorer computes WCAG AA/AAA badges, auto-activates palettes tab, and handles missing dark tokens', () => {
  const ctx = runExplorer({
    project: { name: 'Contrast Check', platform: 'web' },
    palettes: [
      {
        id: 'high-contrast',
        name: 'Crisp Ink',
        badge: 'Recommended',
        rationale: 'Maximum legibility',
        light: { canvas: '#f8fafc', surface: '#ffffff', text: '#000000', muted: '#475569', primary: '#1d4ed8', onPrimary: '#ffffff', border: '#cbd5e1' },
        dark: { canvas: '#09090b', surface: '#18181b', text: '#f4f4f5', muted: '#a1a1aa', primary: '#60a5fa', onPrimary: '#09090b', border: '#27272a' },
      },
      {
        id: 'low-contrast',
        name: 'Weak Pair',
        rationale: 'Tests fail badge',
        light: { canvas: '#aaaaaa', surface: '#aaaaaa', text: '#999999', muted: '#999999', primary: '#cccccc', onPrimary: '#ffffff', border: '#bbbbbb' },
      },
    ],
  });
  try {
    assert.equal(ctx.res.status, 0, ctx.res.stderr);
    assert.match(ctx.html, /data-initial-tab="palettes"/);
    assert.match(ctx.html, /21\.0:1/);
    assert.match(ctx.html, /AAA/);
    assert.match(ctx.html, /FAIL/i);
    assert.match(ctx.html, /data-theme-toggle/);
    assert.match(ctx.html, /Palette: high-contrast/);
  } finally {
    ctx.cleanup();
  }
  const lightOnly = runExplorer({
    project: { name: 'Light Only' },
    palettes: [{
      id: 'light-1', name: 'Paper', rationale: 'Light only',
      light: { canvas: '#fff', surface: '#fff', text: '#111', muted: '#555', primary: '#1d4ed8', onPrimary: '#fff', border: '#ddd' },
    }],
  });
  try {
    assert.equal(lightOnly.res.status, 0, lightOnly.res.stderr);
    assert.doesNotMatch(lightOnly.html, /data-theme-toggle="enabled"/);
  } finally {
    lightOnly.cleanup();
  }
});

test('render-explorer escapes untrusted HTML/script strings and strips unsafe URLs', () => {
  const ctx = runExplorer({
    project: { name: '<script>alert(1)</script>App', summary: '"><img src=x onerror=alert(2)>' },
    styles: [{
      id: 'safe-1', name: '<b>Bold</b>', score: 8, references: ['<svg onload=alert(3)>'],
      characteristics: ['Clean'], pros: 'Safe',
      preview: { layout: 'workspace', bg: '#fff', surface: '#fff', text: '#111', muted: '#555', primary: '#111', border: '#ddd' },
    }],
    sources: [
      { name: 'EvilJS', url: 'javascript:alert(4)', use: 'Should strip link' },
      { name: 'EvilData', url: 'data:text/html,<script>alert(5)</script>', use: 'Should strip link' },
      { name: 'GoodHTTPS', url: 'https://refero.design', use: 'Valid' },
    ],
  });
  try {
    assert.equal(ctx.res.status, 0, ctx.res.stderr);
    assert.doesNotMatch(ctx.html, /<script>alert\(1\)<\/script>/);
    assert.match(ctx.html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
    assert.doesNotMatch(ctx.html, /href="javascript:/i);
    assert.doesNotMatch(ctx.html, /href="data:/i);
    assert.match(ctx.html, /href="https:\/\/refero\.design"/);
  } finally {
    ctx.cleanup();
  }
});

test('render-explorer rejects invalid inputs with clear error messages and honors --tab', () => {
  const badJson = runExplorer('{not-json');
  assert.notEqual(badJson.res.status, 0);
  badJson.cleanup();

  const empty = runExplorer({ project: { name: 'Empty' } });
  assert.notEqual(empty.res.status, 0);
  assert.match(empty.res.stderr, /styles|palettes/i);
  empty.cleanup();

  const badScore = runExplorer({
    project: { name: 'Bad Score' },
    styles: [{ id: 's1', name: 'S1', score: 15, references: ['A'], characteristics: ['B'], pros: 'C', preview: { layout: 'saas', bg: '#fff', surface: '#fff', text: '#000', muted: '#555', primary: '#000', border: '#ddd' } }],
  });
  assert.notEqual(badScore.res.status, 0);
  assert.match(badScore.res.stderr, /score/i);
  badScore.cleanup();

  const forcedTab = runExplorer({
    project: { name: 'Both' },
    styles: [{ id: 's1', name: 'S1', score: 8, references: ['A'], characteristics: ['B'], pros: 'C', preview: { layout: 'saas', bg: '#fff', surface: '#fff', text: '#000', muted: '#555', primary: '#000', border: '#ddd' } }],
    palettes: [{ id: 'p1', name: 'P1', rationale: 'R', light: { canvas: '#fff', surface: '#fff', text: '#000', muted: '#555', primary: '#000', onPrimary: '#fff', border: '#ddd' } }],
  }, ['--tab=styles']);
  assert.equal(forcedTab.res.status, 0, forcedTab.res.stderr);
  assert.match(forcedTab.html, /data-initial-tab="styles"/);
  forcedTab.cleanup();
});
