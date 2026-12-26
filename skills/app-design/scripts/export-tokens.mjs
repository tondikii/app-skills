#!/usr/bin/env node
// Export tokens from a Google-format DESIGN.md front matter to CSS variables, a Tailwind theme snippet, or JSON.
// Usage: node export-tokens.mjs DESIGN.md out.(css|js|json) [--tailwind | --json]
// Supports the YAML subset used by design-md-template.md: block maps, inline {a: b} maps, quoted scalars, comments.
import fs from 'node:fs';
import path from 'node:path';

const [input, output] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const tailwind = process.argv.includes('--tailwind');
const jsonOut = process.argv.includes('--json');
if (!input || !output || (tailwind && jsonOut)) {
  console.error('usage: export-tokens.mjs DESIGN.md out.(css|js|json) [--tailwind | --json]');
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

if (!fs.existsSync(input)) {
  console.error('input file not found: ' + input);
  process.exit(1);
}
const md = fs.readFileSync(input, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
const fm = md.match(/^---\n([\s\S]*?)\n---/);
if (!fm) { console.error('no YAML front matter in ' + input); process.exit(1); }
const tokens = parseYaml(fm[1]);

const lookup = (ref) => ref.split('.').reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), tokens);
const resolveRefs = (v, seen = new Set()) => String(v).replace(/\{([\w.-]+)\}/g, (_, p) => {
  if (seen.has(p)) {
    console.error(`circular token reference: ${[...seen, p].join(' -> ')}`);
    process.exit(1);
  }
  const r = lookup(p);
  if (typeof r !== 'string') return `{${p}}`;
  const nextSeen = new Set(seen);
  nextSeen.add(p);
  return resolveRefs(r, nextSeen);
});
const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/[\s_]+/g, '-').toLowerCase();

function flat(prefix, src, out = []) {
  for (const [k, v] of Object.entries(src || {})) {
    const key = `${prefix}-${kebab(k)}`;
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      flat(key, v, out);
    } else if (v !== null && v !== undefined) {
      out.push([`--${key}`, resolveRefs(v)]);
    }
  }
  return out;
}

const light = [
  ...flat('color', tokens.colors),
  ...flat('radius', tokens.rounded),
  ...flat('space', tokens.spacing),
  ...flat('type', tokens.typography),
  ...flat('motion', tokens.motion),
  ...flat('elevation', tokens.elevation),
  ...flat('z', tokens['z-index']),
  ...flat('bp', tokens.breakpoints),
];
const dark = flat('color', tokens['colors-dark']);
const block = (sel, rows) => `${sel} {\n${rows.map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}\n`;

function tailwindMap(prefix, src, filterKey = () => true, stripPrefix = '') {
  const entries = flat(prefix, src)
    .map(([cssVar]) => [cssVar, cssVar.slice(`--${prefix}-`.length)])
    .filter(([, name]) => filterKey(name))
    .map(([cssVar, name]) => {
      const key = stripPrefix && name.startsWith(stripPrefix) ? name.slice(stripPrefix.length) : name;
      return `        '${key}': 'var(${cssVar})',`;
    });
  return entries.join('\n');
}

const resolveDeep = (val) => {
  if (val === null || val === undefined) return val;
  if (Array.isArray(val)) return val.map(resolveDeep);
  if (typeof val === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(val)) out[k] = resolveDeep(v);
    return out;
  }
  return resolveRefs(val);
};

fs.mkdirSync(path.dirname(path.resolve(output)), { recursive: true });
let outText;
if (jsonOut) {
  const payload = {
    name: tokens.name ?? null,
    light: resolveDeep(tokens.colors || {}),
    dark: resolveDeep(tokens['colors-dark'] || {}),
    typography: resolveDeep(tokens.typography || {}),
    rounded: resolveDeep(tokens.rounded || {}),
    spacing: resolveDeep(tokens.spacing || {}),
    motion: resolveDeep(tokens.motion || {}),
    elevation: resolveDeep(tokens.elevation || {}),
    zIndex: resolveDeep(tokens['z-index'] || {}),
    breakpoints: resolveDeep(tokens.breakpoints || {}),
    components: resolveDeep(tokens.components || {}),
  };
  outText = JSON.stringify(payload, null, 2) + '\n';
} else if (tailwind) {
  const sections = [];
  if (tokens.colors) sections.push(`      colors: {\n${tailwindMap('color', tokens.colors)}\n      },`);
  if (tokens.rounded) sections.push(`      borderRadius: {\n${tailwindMap('radius', tokens.rounded)}\n      },`);
  if (tokens.spacing) sections.push(`      spacing: {\n${tailwindMap('space', tokens.spacing)}\n      },`);
  if (tokens.elevation) sections.push(`      boxShadow: {\n${tailwindMap('elevation', tokens.elevation)}\n      },`);
  if (tokens['z-index']) sections.push(`      zIndex: {\n${tailwindMap('z', tokens['z-index'])}\n      },`);
  if (tokens.breakpoints) sections.push(`      screens: {\n${tailwindMap('bp', tokens.breakpoints)}\n      },`);
  if (tokens.motion) {
    const durations = tailwindMap('motion', tokens.motion, (n) => n.startsWith('duration-'), 'duration-');
    const easings = tailwindMap('motion', tokens.motion, (n) => n.startsWith('easing-'), 'easing-');
    if (durations) sections.push(`      transitionDuration: {\n${durations}\n      },`);
    if (easings) sections.push(`      transitionTimingFunction: {\n${easings}\n      },`);
  }
  if (tokens.typography) {
    const families = new Map();
    const fontSizes = [];
    for (const [k, v] of Object.entries(tokens.typography)) {
      if (v && typeof v === 'object') {
        if (v.fontFamily) families.set(kebab(k), `var(--type-${kebab(k)}-font-family)`);
        if (v.fontSize) fontSizes.push(`        '${kebab(k)}': 'var(--type-${kebab(k)}-font-size)',`);
      }
    }
    if (families.size) {
      sections.push(`      fontFamily: {\n${[...families.entries()].map(([k, v]) => `        '${k}': '${v}',`).join('\n')}\n      },`);
    }
    if (fontSizes.length) sections.push(`      fontSize: {\n${fontSizes.join('\n')}\n      },`);
  }
  outText = `/* Tailwind theme extension generated from DESIGN.md. Pair with the CSS variables file. */\nexport default {\n  theme: {\n    extend: {\n${sections.join('\n')}\n    },\n  },\n};\n`;
} else {
  const lightRows = dark.length ? [...light, ['color-scheme', 'light']] : light;
  const darkRows = dark.length ? [...dark, ['color-scheme', 'dark']] : [];
  outText = `/* Generated from DESIGN.md by export-tokens.mjs. Do not edit by hand. */\n` + block(':root', lightRows) + (darkRows.length ? '\n' + block('[data-theme="dark"]', darkRows) : '');
}
fs.writeFileSync(output, outText);
console.log(`wrote ${output} (${light.length} light, ${dark.length} dark tokens)`);
