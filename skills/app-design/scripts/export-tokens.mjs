#!/usr/bin/env node
// Export tokens from a Google-format DESIGN.md front matter to CSS variables or a Tailwind theme snippet.
// Usage: node export-tokens.mjs DESIGN.md out.css [--tailwind]
// Supports the YAML subset used by design-md-template.md: block maps, inline {a: b} maps, quoted scalars, comments.
import fs from 'node:fs';
import path from 'node:path';

const [input, output] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const tailwind = process.argv.includes('--tailwind');
if (!input || !output) {
  console.error('usage: export-tokens.mjs DESIGN.md out.css [--tailwind]');
  process.exit(2);
}

function stripComment(s) {
  let q = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === q) q = null; } else if (c === '"' || c === "'") q = c;
    else if (c === '#' && (i === 0 || /\s/.test(s[i - 1]))) return s.slice(0, i);
  }
  return s;
}
function scalar(v) {
  v = v.trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) return v.slice(1, -1);
  return v;
}
function splitTop(s) {
  const parts = [];
  let depth = 0, q = null, cur = '';
  for (const c of s) {
    if (q) { if (c === q) q = null; cur += c; continue; }
    if (c === '"' || c === "'") { q = c; cur += c; continue; }
    if (c === '{') depth++;
    if (c === '}') depth--;
    if (c === ',' && depth === 0) { parts.push(cur); cur = ''; } else cur += c;
  }
  if (cur.trim()) parts.push(cur);
  return parts;
}
function parseInline(s) {
  s = s.trim();
  if (!(s.startsWith('{') && s.endsWith('}'))) return scalar(s);
  const obj = {};
  for (const part of splitTop(s.slice(1, -1))) {
    const i = part.indexOf(':');
    obj[part.slice(0, i).trim()] = parseInline(part.slice(i + 1));
  }
  return obj;
}
function parseYaml(text) {
  const root = {};
  const stack = [{ indent: -1, obj: root }];
  for (const raw of text.split(/\r?\n/)) {
    const line = stripComment(raw).replace(/\s+$/, '');
    if (!line.trim()) continue;
    const indent = line.match(/^ */)[0].length;
    const m = line.trim().match(/^([^:]+):\s*(.*)$/);
    if (!m) continue;
    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) stack.pop();
    const parent = stack[stack.length - 1].obj;
    const key = m[1].trim();
    if (m[2] === '') {
      parent[key] = {};
      stack.push({ indent, obj: parent[key] });
    } else parent[key] = parseInline(m[2]);
  }
  return root;
}

const md = fs.readFileSync(input, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
const fm = md.match(/^---\n([\s\S]*?)\n---/);
if (!fm) { console.error('no YAML front matter in ' + input); process.exit(1); }
const tokens = parseYaml(fm[1]);

const lookup = (ref) => ref.split('.').reduce((o, k) => (o ? o[k] : undefined), tokens);
const resolveRefs = (v) => String(v).replace(/\{([\w.-]+)\}/g, (_, p) => {
  const r = lookup(p);
  return typeof r === 'string' ? resolveRefs(r) : `{${p}}`;
});
const kebab = (s) => s.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();

function flat(group, prefix, src) {
  const out = [];
  for (const [k, v] of Object.entries(src || {})) {
    if (typeof v === 'object') {
      for (const [pk, pv] of Object.entries(v)) out.push([`--${prefix}-${k}-${kebab(pk)}`, resolveRefs(pv)]);
    } else out.push([`--${prefix}-${k}`, resolveRefs(v)]);
  }
  return out;
}

const light = [
  ...flat('colors', 'color', tokens.colors),
  ...flat('rounded', 'radius', tokens.rounded),
  ...flat('spacing', 'space', tokens.spacing),
  ...flat('typography', 'type', tokens.typography),
];
const dark = flat('colors-dark', 'color', tokens['colors-dark']);
const block = (sel, rows) => `${sel} {\n${rows.map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}\n`;

fs.mkdirSync(path.dirname(path.resolve(output)), { recursive: true });
let outText;
if (tailwind) {
  const colors = Object.keys(tokens.colors || {}).map((k) => `      '${k}': 'var(--color-${k})',`).join('\n');
  outText = `/* Tailwind theme extension generated from DESIGN.md. Pair with the CSS variables file. */\nexport default {\n  theme: {\n    extend: {\n      colors: {\n${colors}\n      },\n    },\n  },\n};\n`;
} else {
  outText = `/* Generated from DESIGN.md by export-tokens.mjs. Do not edit by hand. */\n` + block(':root', light) + (dark.length ? '\n' + block('[data-theme="dark"]', dark) : '');
}
fs.writeFileSync(output, outText);
console.log(`wrote ${output} (${light.length} light, ${dark.length} dark tokens)`);
