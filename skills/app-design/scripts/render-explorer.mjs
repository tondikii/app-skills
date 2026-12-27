#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const VALID_LAYOUTS = ['workspace', 'saas', 'studio', 'dashboard', 'editorial', 'mobile'];
const VALID_DENSITIES = ['compact', 'balanced', 'airy'];
const VALID_TABS = ['styles', 'palettes'];
const REQUIRED_PALETTE_KEYS = ['canvas', 'surface', 'text', 'muted', 'primary', 'onPrimary', 'border'];

function printHelp() {
  process.stdout.write([
    'Usage: node render-explorer.mjs --input=<path.json> --out=<path.html> [--tab=styles|palettes]',
    '',
    'Generates a self-contained, file://-safe interactive HTML visual explorer',
    'for style directions and WCAG-checked color palettes.',
    '',
    'Options:',
    '  --input=<path>          Path to explorer-data.json (required)',
    '  --out=<path>            Output path for style-explorer.html (required)',
    '  --tab=styles|palettes   Initial active tab (defaults to palettes if present, else styles)',
    '  --help                  Show this help text',
    '',
  ].join('\n'));
}

function parseArgs(argv) {
  const opts = { input: null, out: null, tab: null, help: false };
  for (const arg of argv) {
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg.startsWith('--input=')) opts.input = arg.slice('--input='.length);
    else if (arg.startsWith('--out=')) opts.out = arg.slice('--out='.length);
    else if (arg.startsWith('--tab=')) opts.tab = arg.slice('--tab='.length);
    else throw new Error(`Unknown flag: ${arg}`);
  }
  if (!opts.help) {
    if (!opts.input) throw new Error('Missing required --input=<path.json>');
    if (!opts.out) throw new Error('Missing required --out=<path.html>');
    if (opts.tab !== null && !VALID_TABS.includes(opts.tab)) {
      throw new Error(`Invalid --tab="${opts.tab}" (expected styles or palettes)`);
    }
  }
  return opts;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function safeUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const parsed = new URL(value.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    if (parsed.pathname === '/' && !parsed.search && !parsed.hash && !value.trim().endsWith('/')) {
      return parsed.origin;
    }
    return parsed.href;
  } catch {
    return null;
  }
}

function safeCssColor(value, fallback = '#000000') {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(trimmed)) return trimmed;
  if (/^(?:rgb|hsl)a?\(\s*[0-9.%\s,/]+\)$/i.test(trimmed)) return trimmed;
  return fallback;
}

function safeCssRadius(value, fallback = '10px') {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (/^[0-9]+(?:\.[0-9]+)?(?:px|rem|em|%)$/.test(trimmed)) return trimmed;
  return fallback;
}

function safeCssFont(value, fallback = 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif') {
  if (typeof value !== 'string') return fallback;
  const cleaned = value.replace(/[;{}<>()\\]/g, '').replace(/url/gi, '').trim();
  return cleaned || fallback;
}

function parseHex(hex) {
  if (typeof hex !== 'string') return null;
  const m = hex.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  const raw = m[1].length === 3
    ? m[1].split('').map((c) => c + c).join('')
    : m[1];
  return [
    parseInt(raw.slice(0, 2), 16),
    parseInt(raw.slice(2, 4), 16),
    parseInt(raw.slice(4, 6), 16),
  ];
}

function relativeLuminance(hex) {
  const rgb = parseHex(hex);
  if (!rgb) return null;
  const [r, g, b] = rgb.map((ch) => {
    const s = ch / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg, bg) {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  if (l1 === null || l2 === null) return null;
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

function wcagBadge(ratio) {
  if (ratio === null) return { label: 'N/A', cls: 'badge-na', text: 'N/A' };
  const formatted = `${ratio.toFixed(1)}:1`;
  if (ratio >= 7) return { label: 'AAA', cls: 'badge-aaa', text: `${formatted} AAA` };
  if (ratio >= 4.5) return { label: 'AA', cls: 'badge-aa', text: `${formatted} AA` };
  if (ratio >= 3) return { label: 'AA-Large', cls: 'badge-large', text: `${formatted} AA-Large` };
  return { label: 'FAIL', cls: 'badge-fail', text: `${formatted} FAIL` };
}

function validateInput(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Input JSON must be an object');
  }
  if (!data.project || typeof data.project.name !== 'string' || !data.project.name.trim()) {
    throw new Error('project.name must be a non-empty string');
  }
  const styles = Array.isArray(data.styles) ? data.styles : [];
  const palettes = Array.isArray(data.palettes) ? data.palettes : [];
  if (styles.length === 0 && palettes.length === 0) {
    throw new Error('Input must contain at least one entry in styles[] or palettes[]');
  }
  if (styles.length > 6) throw new Error(`styles[] supports 1-6 items (got ${styles.length})`);
  if (palettes.length > 6) throw new Error(`palettes[] supports 1-6 items (got ${palettes.length})`);

  for (let i = 0; i < styles.length; i++) {
    const s = styles[i];
    if (!s || typeof s !== 'object') throw new Error(`styles[${i}] must be an object`);
    if (typeof s.id !== 'string' || !s.id.trim()) throw new Error(`styles[${i}].id is required`);
    if (typeof s.name !== 'string' || !s.name.trim()) throw new Error(`styles[${i}].name is required`);
    if (typeof s.score !== 'number' || !Number.isFinite(s.score) || s.score < 0 || s.score > 10) {
      throw new Error(`styles[${i}].score must be a finite number between 0 and 10 (got ${s.score})`);
    }
    if (!Array.isArray(s.references)) throw new Error(`styles[${i}].references must be an array`);
    if (!Array.isArray(s.characteristics)) throw new Error(`styles[${i}].characteristics must be an array`);
    if (typeof s.pros !== 'string' || !s.pros.trim()) throw new Error(`styles[${i}].pros is required`);
    if (!s.preview || typeof s.preview !== 'object') throw new Error(`styles[${i}].preview is required`);
    if (!VALID_LAYOUTS.includes(s.preview.layout)) {
      throw new Error(`styles[${i}].preview.layout "${s.preview.layout}" must be one of ${VALID_LAYOUTS.join(', ')}`);
    }
    if (s.preview.density !== undefined && !VALID_DENSITIES.includes(s.preview.density)) {
      throw new Error(`styles[${i}].preview.density "${s.preview.density}" must be one of ${VALID_DENSITIES.join(', ')}`);
    }
  }

  for (let i = 0; i < palettes.length; i++) {
    const p = palettes[i];
    if (!p || typeof p !== 'object') throw new Error(`palettes[${i}] must be an object`);
    if (typeof p.id !== 'string' || !p.id.trim()) throw new Error(`palettes[${i}].id is required`);
    if (typeof p.name !== 'string' || !p.name.trim()) throw new Error(`palettes[${i}].name is required`);
    if (typeof p.rationale !== 'string' || !p.rationale.trim()) throw new Error(`palettes[${i}].rationale is required`);
    if (!p.light || typeof p.light !== 'object') throw new Error(`palettes[${i}].light is required`);
    for (const key of REQUIRED_PALETTE_KEYS) {
      if (typeof p.light[key] !== 'string' || !p.light[key].trim()) {
        throw new Error(`palettes[${i}].light.${key} is required`);
      }
    }
  }

  return { styles, palettes };
}

function renderMockup(preview, extraAttrs = '') {
  const layout = VALID_LAYOUTS.includes(preview.layout) ? preview.layout : 'workspace';
  const density = VALID_DENSITIES.includes(preview.density) ? preview.density : 'balanced';
  const styleVars = [
    `--m-bg:${safeCssColor(preview.bg, '#f8fafc')}`,
    `--m-surface:${safeCssColor(preview.surface, '#ffffff')}`,
    `--m-text:${safeCssColor(preview.text, '#0f172a')}`,
    `--m-muted:${safeCssColor(preview.muted, '#475569')}`,
    `--m-primary:${safeCssColor(preview.primary, '#0f766e')}`,
    `--m-accent:${safeCssColor(preview.accent || preview.primary, '#f59e0b')}`,
    `--m-border:${safeCssColor(preview.border, '#e2e8f0')}`,
    `--m-radius:${safeCssRadius(preview.radius, '8px')}`,
    `--m-font:${safeCssFont(preview.font)}`,
  ].join(';');

  let inner = '';
  if (layout === 'workspace') {
    inner = `
      <div class="mk-sidebar">
        <span class="mk-dot"></span>
        <div class="mk-nav mk-nav-active"></div>
        <div class="mk-nav"></div>
        <div class="mk-nav"></div>
        <div class="mk-nav mk-nav-short"></div>
      </div>
      <div class="mk-main">
        <div class="mk-topbar"><span class="mk-title-bar"></span><span class="mk-btn"></span></div>
        <div class="mk-row"><span class="mk-pill"></span><span class="mk-line mk-w60"></span><span class="mk-tag"></span></div>
        <div class="mk-row"><span class="mk-pill mk-pill-accent"></span><span class="mk-line mk-w45"></span><span class="mk-tag"></span></div>
        <div class="mk-row"><span class="mk-pill"></span><span class="mk-line mk-w55"></span><span class="mk-tag"></span></div>
      </div>`;
  } else if (layout === 'saas') {
    inner = `
      <div class="mk-saas-nav"><span class="mk-logo"></span><div class="mk-nav-links"><span></span><span></span><span></span></div><span class="mk-btn"></span></div>
      <div class="mk-saas-hero">
        <div class="mk-h1"></div>
        <div class="mk-sub"></div>
        <div class="mk-actions"><span class="mk-btn"></span><span class="mk-btn-ghost"></span></div>
      </div>
      <div class="mk-grid-3"><div class="mk-card"></div><div class="mk-card"></div><div class="mk-card"></div></div>`;
  } else if (layout === 'studio') {
    inner = `
      <div class="mk-topbar"><span class="mk-title-bar"></span><span class="mk-btn"></span></div>
      <div class="mk-studio-body">
        <div class="mk-canvas-box"><div class="mk-art mk-art-1"></div><div class="mk-art mk-art-2"></div></div>
        <div class="mk-inspector"><div class="mk-line"></div><div class="mk-line mk-w60"></div><div class="mk-swatch-row"><span></span><span></span><span></span></div><div class="mk-line mk-w45"></div></div>
      </div>`;
  } else if (layout === 'dashboard') {
    inner = `
      <div class="mk-topbar"><span class="mk-title-bar"></span><span class="mk-btn"></span></div>
      <div class="mk-kpi-row">
        <div class="mk-kpi"><span class="mk-line mk-w45"></span><span class="mk-num"></span></div>
        <div class="mk-kpi"><span class="mk-line mk-w55"></span><span class="mk-num"></span></div>
        <div class="mk-kpi"><span class="mk-line mk-w45"></span><span class="mk-num"></span></div>
      </div>
      <div class="mk-chart"><span style="height:35%"></span><span style="height:60%"></span><span style="height:48%"></span><span style="height:82%"></span><span style="height:68%"></span><span style="height:92%"></span></div>`;
  } else if (layout === 'editorial') {
    inner = `
      <div class="mk-ed-head"><span class="mk-kicker"></span><div class="mk-h1"></div><div class="mk-line mk-w60"></div></div>
      <div class="mk-ed-cols">
        <div class="mk-ed-col"><div class="mk-line"></div><div class="mk-line"></div><div class="mk-line mk-w55"></div></div>
        <div class="mk-ed-side"><div class="mk-card mk-accent-bar"></div><div class="mk-line mk-w60"></div></div>
      </div>`;
  } else {
    inner = `
      <div class="mk-phone">
        <div class="mk-phone-notch"></div>
        <div class="mk-phone-head"><span class="mk-title-bar"></span><span class="mk-dot"></span></div>
        <div class="mk-card mk-phone-card"><div class="mk-line mk-w60"></div><div class="mk-line mk-w45"></div></div>
        <div class="mk-card mk-phone-card"><div class="mk-line mk-w55"></div><div class="mk-btn mk-btn-full"></div></div>
        <div class="mk-phone-tabbar"><span></span><span class="active"></span><span></span><span></span></div>
      </div>`;
  }

  return `<div class="mk mk-${layout} mk-d-${density}" data-layout="${escapeHtml(layout)}" style="${styleVars}" ${extraAttrs}>${inner}</div>`;
}

function renderComparisonTable(styles) {
  if (styles.length < 2) return '';
  const ratingKeys = [...new Set(styles.flatMap((s) => (s.ratings && typeof s.ratings === 'object' ? Object.keys(s.ratings) : [])))];
  return `
    <section class="panel" aria-labelledby="compare-heading">
      <div class="section-head">
        <h2 id="compare-heading">Comparison Matrix</h2>
        <span class="muted">Side-by-side fit score and trade-offs</span>
      </div>
      <div class="table-wrap">
        <table class="compare-table">
          <thead>
            <tr>
              <th>Style</th>
              <th>Fit Score</th>
              ${ratingKeys.map((k) => `<th>${escapeHtml(k)}</th>`).join('')}
              <th>Pros</th>
              <th>Trade-off</th>
            </tr>
          </thead>
          <tbody>
            ${styles.map((s) => `
              <tr>
                <td><strong>${escapeHtml(s.name)}</strong></td>
                <td class="tabular">${escapeHtml(s.score.toFixed(1))}/10</td>
                ${ratingKeys.map((k) => `<td>${escapeHtml(s.ratings?.[k] ?? '—')}</td>`).join('')}
                <td>${escapeHtml(s.pros)}</td>
                <td>${escapeHtml(s.cons ?? '—')}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </section>`;
}

function renderBlendCard(blend, fallbackPreview) {
  if (!blend || typeof blend !== 'object') return '';
  const parts = Array.isArray(blend.parts) ? blend.parts : [];
  const principles = Array.isArray(blend.principles) ? blend.principles : [];
  const typo = blend.typography && typeof blend.typography === 'object' ? blend.typography : null;
  const paletteColors = ['#0f766e', '#2563eb', '#d97706', '#7c3aed', '#059669'];
  return `
    <section class="panel blend-card" aria-labelledby="blend-heading">
      <div class="blend-grid">
        <div>
          <span class="pill-rec">Recommended Blend</span>
          <h2 id="blend-heading">${escapeHtml(blend.name || 'Blended Direction')}</h2>
          ${blend.subtitle ? `<p class="muted">${escapeHtml(blend.subtitle)}</p>` : ''}
          ${parts.length > 0 ? `
            <div class="blend-bars">
              ${parts.map((part, idx) => {
                const pct = Math.max(0, Math.min(100, Number(part.percent) || 0));
                const color = safeCssColor(part.color, paletteColors[idx % paletteColors.length]);
                return `
                  <div class="blend-part">
                    <div class="blend-part-head">
                      <span><strong>${escapeHtml(part.label)}</strong> — ${escapeHtml(part.role)}</span>
                      <span class="tabular">${pct}%</span>
                    </div>
                    <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${color}"></div></div>
                  </div>`;
              }).join('')}
            </div>` : ''}
          ${principles.length > 0 ? `
            <div class="principles">
              <h3>Design Principles</h3>
              <ul>${principles.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}</ul>
            </div>` : ''}
        </div>
        <div class="blend-aside">
          ${(blend.preview || fallbackPreview) ? renderMockup(blend.preview || fallbackPreview, 'aria-hidden="true"') : ''}
          ${typo ? `
            <div class="typo-sample" style="font-family:${escapeHtml(safeCssFont(typo.fonts))}">
              <div class="typo-label">Typography Voice</div>
              <div class="typo-heading">${escapeHtml(typo.heading || 'Primary Heading')}</div>
              <div class="typo-subhead">${escapeHtml(typo.subhead || 'Clear supporting hierarchy')}</div>
              <div class="typo-fonts muted">${escapeHtml(typo.fonts || 'System stack')}</div>
            </div>` : ''}
        </div>
      </div>
    </section>`;
}

function renderSources(sources) {
  if (!Array.isArray(sources) || sources.length === 0) return '';
  return `
    <section class="panel" aria-labelledby="sources-heading">
      <div class="section-head">
        <h2 id="sources-heading">Reference Sources</h2>
        <span class="muted">External inspiration directories to explore further</span>
      </div>
      <div class="sources-grid">
        ${sources.map((src) => {
          const href = safeUrl(src?.url);
          const name = escapeHtml(src?.name || 'Source');
          return `
            <article class="source-card">
              <div class="source-title">
                ${href ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${name}</a>` : `<span>${name}</span>`}
              </div>
              <p class="muted">${escapeHtml(src?.use || '')}</p>
            </article>`;
        }).join('')}
      </div>
    </section>`;
}

function renderContrastChips(tokens, modeLabel) {
  const pairs = [
    ['Text / Surface', tokens.text, tokens.surface],
    ['Muted / Surface', tokens.muted, tokens.surface],
    ['OnPrimary / Primary', tokens.onPrimary, tokens.primary],
  ];
  return `
    <div class="contrast-group" data-mode-view="${modeLabel}">
      ${pairs.map(([label, fg, bg]) => {
        const ratio = contrastRatio(fg, bg);
        const badge = wcagBadge(ratio);
        return `<div class="contrast-chip"><span>${escapeHtml(label)}</span><span class="badge ${badge.cls}">${escapeHtml(badge.text)}</span></div>`;
      }).join('')}
    </div>`;
}

function renderSwatches(tokens, modeLabel) {
  const keys = ['canvas', 'surface', 'text', 'muted', 'primary', 'onPrimary', 'secondary', 'border', 'success', 'warning', 'danger'];
  return `
    <div class="swatches" data-mode-view="${modeLabel}">
      ${keys.filter((k) => tokens[k]).map((k) => `
        <div class="swatch">
          <span class="swatch-color" style="background:${safeCssColor(tokens[k])}"></span>
          <span class="swatch-name">${escapeHtml(k)}</span>
          <code class="swatch-hex">${escapeHtml(tokens[k])}</code>
        </div>`).join('')}
    </div>`;
}

function renderPalettePreview(tokens, layout, modeLabel) {
  return renderMockup({
    layout: layout || 'workspace',
    bg: tokens.canvas,
    surface: tokens.surface,
    text: tokens.text,
    muted: tokens.muted,
    primary: tokens.primary,
    accent: tokens.secondary || tokens.primary,
    border: tokens.border,
    radius: '10px',
    density: 'balanced',
  }, `data-mode-view="${modeLabel}" aria-hidden="true"`);
}

function renderExplorerHtml(data, { initialTab }) {
  const { styles, palettes } = validateInput(data);
  const resolvedTab = initialTab || (palettes.length > 0 ? 'palettes' : 'styles');
  const hasDark = palettes.some((p) => p.dark && typeof p.dark === 'object');
  const previewLayout = styles[0]?.preview?.layout || 'workspace';

  const styleCardsHtml = styles.map((s) => `
    <article class="card selectable" data-select-group="style" data-select-id="${escapeHtml(s.id)}" data-snippet="${escapeHtml(`Style: ${s.id}`)}" tabindex="0" role="button" aria-pressed="false">
      <div class="card-preview">${renderMockup(s.preview)}</div>
      <div class="card-body">
        <div class="card-head">
          <div>
            <h3>${escapeHtml(s.name)}</h3>
            <div class="card-meta">
              ${s.badge ? `<span class="pill-rec">${escapeHtml(s.badge)}</span>` : ''}
              <span class="score tabular">${escapeHtml(s.score.toFixed(1))}/10</span>
            </div>
          </div>
          <span class="select-mark" aria-hidden="true">Select</span>
        </div>
        ${s.references.length > 0 ? `<p class="refs"><strong>Refs:</strong> ${s.references.map(escapeHtml).join(' · ')}</p>` : ''}
        <ul class="traits">${s.characteristics.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}</ul>
        <p class="pros"><strong>Pros:</strong> ${escapeHtml(s.pros)}</p>
        ${s.cons ? `<p class="cons muted"><strong>Trade-off:</strong> ${escapeHtml(s.cons)}</p>` : ''}
        <div class="card-foot">
          <code class="snippet">${escapeHtml(`Style: ${s.id}`)}</code>
          <button type="button" class="copy-btn" data-copy="${escapeHtml(`Style: ${s.id}`)}">Copy</button>
        </div>
      </div>
    </article>`).join('');

  const paletteCardsHtml = palettes.map((p) => `
    <article class="card selectable palette-card" data-select-group="palette" data-select-id="${escapeHtml(p.id)}" data-snippet="${escapeHtml(`Palette: ${p.id}`)}" data-has-dark="${p.dark ? 'true' : 'false'}" tabindex="0" role="button" aria-pressed="false">
      <div class="card-preview">
        ${renderPalettePreview(p.light, previewLayout, 'light')}
        ${p.dark ? renderPalettePreview(p.dark, previewLayout, 'dark') : ''}
      </div>
      <div class="card-body">
        <div class="card-head">
          <div>
            <h3>${escapeHtml(p.name)}</h3>
            ${p.badge ? `<span class="pill-rec">${escapeHtml(p.badge)}</span>` : ''}
          </div>
          <span class="select-mark" aria-hidden="true">Select</span>
        </div>
        <p class="muted">${escapeHtml(p.rationale)}</p>
        ${renderSwatches(p.light, 'light')}
        ${p.dark ? renderSwatches(p.dark, 'dark') : ''}
        ${renderContrastChips(p.light, 'light')}
        ${p.dark ? renderContrastChips(p.dark, 'dark') : ''}
        <div class="card-foot">
          <code class="snippet">${escapeHtml(`Palette: ${p.id}`)}</code>
          <button type="button" class="copy-btn" data-copy="${escapeHtml(`Palette: ${p.id}`)}">Copy</button>
        </div>
      </div>
    </article>`).join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(data.project.name)} — Style &amp; Palette Explorer</title>
<style>
  :root {
    --bg: #f4f5f7;
    --surface: #ffffff;
    --surface-2: #f8fafc;
    --text: #0f172a;
    --muted: #475569;
    --border: #e2e8f0;
    --primary: #0f766e;
    --on-primary: #ffffff;
    --radius: 14px;
    --shadow: 0 1px 2px rgba(15, 23, 42, 0.05), 0 8px 24px rgba(15, 23, 42, 0.04);
    --motion-fast: 150ms;
    --motion-base: 240ms;
    --ease: cubic-bezier(0.22, 1, 0.36, 1);
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: var(--bg); color: var(--text); font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; line-height: 1.5; }
  body { min-height: 100dvh; }
  .shell { max-width: 1220px; margin: 0 auto; padding: 28px 20px 88px; }
  header.hero { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 16px; margin-bottom: 24px; }
  .kicker { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--primary); }
  h1 { margin: 4px 0 6px; font-size: clamp(24px, 3vw, 34px); letter-spacing: -0.02em; line-height: 1.15; }
  h2 { margin: 0; font-size: 20px; letter-spacing: -0.015em; }
  h3 { margin: 0; font-size: 16px; }
  p { margin: 6px 0; }
  .muted { color: var(--muted); }
  .tabular { font-variant-numeric: tabular-nums; }
  .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
  .tablist { display: inline-flex; background: var(--surface); border: 1px solid var(--border); padding: 4px; border-radius: 999px; gap: 4px; }
  .tab-btn { border: 0; background: transparent; color: var(--muted); font: inherit; font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 999px; cursor: pointer; transition: background var(--motion-fast) var(--ease), color var(--motion-fast) var(--ease), transform var(--motion-fast) var(--ease); }
  .tab-btn[aria-selected="true"] { background: var(--text); color: var(--surface); }
  .tab-btn:active { transform: scale(0.97); }
  .theme-toggle { display: inline-flex; align-items: center; gap: 6px; background: var(--surface); border: 1px solid var(--border); border-radius: 999px; padding: 4px; }
  .theme-btn { border: 0; background: transparent; color: var(--muted); font: inherit; font-size: 13px; font-weight: 600; padding: 6px 12px; border-radius: 999px; cursor: pointer; transition: background var(--motion-fast) var(--ease), color var(--motion-fast) var(--ease); }
  .theme-btn[aria-pressed="true"] { background: var(--primary); color: var(--on-primary); }
  .tabpanel { display: none; animation: panelEnter var(--motion-base) var(--ease); }
  .tabpanel.active { display: block; }
  @keyframes panelEnter { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 18px; margin-bottom: 24px; }
  .card { background: var(--surface); border: 1.5px solid var(--border); border-radius: var(--radius); overflow: hidden; box-shadow: var(--shadow); display: flex; flex-direction: column; transition: transform var(--motion-fast) var(--ease), border-color var(--motion-fast) var(--ease), box-shadow var(--motion-fast) var(--ease); cursor: pointer; }
  @media (hover: hover) and (pointer: fine) {
    .card:hover { transform: translateY(-2px); border-color: #94a3b8; }
  }
  .card.selected { border-color: var(--primary); box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.16), var(--shadow); }
  .card:focus-visible, .tab-btn:focus-visible, .theme-btn:focus-visible, .copy-btn:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
  .card-preview { padding: 14px; background: var(--surface-2); border-bottom: 1px solid var(--border); }
  .card-body { padding: 16px; display: flex; flex-direction: column; gap: 8px; flex: 1; }
  .card-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
  .card-meta { display: flex; align-items: center; gap: 8px; margin-top: 4px; flex-wrap: wrap; }
  .pill-rec { display: inline-block; font-size: 11px; font-weight: 700; letter-spacing: 0.03em; text-transform: uppercase; background: #ccfbf1; color: #0f766e; padding: 2px 8px; border-radius: 999px; }
  .score { font-size: 13px; font-weight: 700; color: var(--text); }
  .select-mark { font-size: 12px; font-weight: 600; color: var(--muted); border: 1px solid var(--border); padding: 3px 9px; border-radius: 999px; white-space: nowrap; }
  .card.selected .select-mark { background: var(--primary); border-color: var(--primary); color: var(--on-primary); }
  .refs { font-size: 13px; margin: 2px 0; }
  .traits { margin: 2px 0 4px 18px; padding: 0; font-size: 13px; color: var(--muted); }
  .pros, .cons { font-size: 13px; margin: 0; }
  .card-foot { margin-top: auto; padding-top: 10px; border-top: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; gap: 8px; }
  code.snippet { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12px; background: var(--surface-2); border: 1px solid var(--border); padding: 3px 8px; border-radius: 6px; }
  .copy-btn { border: 1px solid var(--border); background: var(--surface); color: var(--text); font: inherit; font-size: 12px; font-weight: 600; padding: 5px 10px; border-radius: 7px; cursor: pointer; transition: transform var(--motion-fast) var(--ease), background var(--motion-fast) var(--ease); }
  .copy-btn:active { transform: scale(0.95); }
  .panel { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 20px; margin-bottom: 20px; box-shadow: var(--shadow); }
  .section-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 14px; }
  .blend-grid { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 24px; align-items: start; }
  @media (max-width: 820px) { .blend-grid { grid-template-columns: 1fr; } }
  .blend-bars { display: flex; flex-direction: column; gap: 10px; margin: 14px 0; }
  .blend-part-head { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 4px; }
  .bar-track { height: 9px; border-radius: 999px; background: var(--surface-2); overflow: hidden; border: 1px solid var(--border); }
  .bar-fill { height: 100%; border-radius: 999px; transition: transform var(--motion-base) var(--ease); transform-origin: left; }
  .principles h3 { margin: 14px 0 6px; font-size: 14px; }
  .principles ul { margin: 0 0 0 18px; padding: 0; font-size: 14px; color: var(--muted); }
  .typo-sample { margin-top: 12px; padding: 14px; border-radius: 10px; background: var(--surface-2); border: 1px solid var(--border); }
  .typo-label { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--primary); }
  .typo-heading { font-size: 20px; font-weight: 700; margin-top: 4px; }
  .typo-subhead { font-size: 14px; color: var(--muted); }
  .typo-fonts { font-size: 12px; margin-top: 6px; }
  .table-wrap { overflow-x: auto; }
  .compare-table { width: 100%; border-collapse: collapse; font-size: 13px; }
  .compare-table th, .compare-table td { text-align: left; padding: 10px 12px; border-bottom: 1px solid var(--border); vertical-align: top; }
  .compare-table th { font-size: 12px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--muted); background: var(--surface-2); }
  .sources-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; }
  .source-card { padding: 12px 14px; border: 1px solid var(--border); border-radius: 10px; background: var(--surface-2); }
  .source-title a { color: var(--primary); font-weight: 700; text-decoration: none; }
  .source-title a:hover { text-decoration: underline; }
  .swatches { display: grid; grid-template-columns: repeat(auto-fill, minmax(76px, 1fr)); gap: 8px; margin-top: 4px; }
  .swatch { display: flex; flex-direction: column; gap: 2px; }
  .swatch-color { height: 28px; border-radius: 7px; border: 1px solid rgba(15, 23, 42, 0.14); }
  .swatch-name { font-size: 11px; font-weight: 600; }
  .swatch-hex { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 10px; color: var(--muted); }
  .contrast-group { display: flex; flex-direction: column; gap: 5px; margin-top: 6px; }
  .contrast-chip { display: flex; justify-content: space-between; align-items: center; font-size: 12px; gap: 8px; }
  .badge { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 11px; font-weight: 700; padding: 2px 7px; border-radius: 999px; }
  .badge-aaa { background: #dcfce7; color: #166534; }
  .badge-aa { background: #dbeafe; color: #1e40af; }
  .badge-large { background: #fef3c7; color: #92400e; }
  .badge-fail { background: #fee2e2; color: #991b1b; }
  .badge-na { background: #e2e8f0; color: #334155; }
  body[data-preview-mode="light"] [data-mode-view="dark"] { display: none; }
  body[data-preview-mode="dark"] .palette-card[data-has-dark="true"] [data-mode-view="light"] { display: none; }
  body[data-preview-mode="dark"] .palette-card[data-has-dark="false"] [data-mode-view="dark"] { display: none; }
  .selection-bar { position: fixed; left: 50%; bottom: 16px; transform: translateX(-50%) translateY(16px); opacity: 0; pointer-events: none; background: var(--text); color: var(--surface); padding: 10px 16px; border-radius: 999px; display: flex; align-items: center; gap: 12px; box-shadow: 0 12px 32px rgba(15, 23, 42, 0.25); transition: opacity var(--motion-fast) var(--ease), transform var(--motion-fast) var(--ease); z-index: 20; font-size: 13px; }
  .selection-bar.visible { opacity: 1; transform: translateX(-50%) translateY(0); pointer-events: auto; }
  .selection-bar code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; background: rgba(255, 255, 255, 0.14); padding: 2px 8px; border-radius: 6px; }
  .empty-tab { padding: 36px; text-align: center; background: var(--surface); border: 1px dashed var(--border); border-radius: var(--radius); color: var(--muted); }
  /* Scaled mini-UI mockups */
  .mk { background: var(--m-bg); color: var(--m-text); border: 1px solid var(--m-border); border-radius: var(--m-radius); font-family: var(--m-font); min-height: 164px; overflow: hidden; display: flex; flex-direction: column; padding: 10px; gap: 8px; }
  .mk-d-compact { padding: 7px; gap: 5px; }
  .mk-d-airy { padding: 14px; gap: 11px; }
  .mk-workspace { flex-direction: row; padding: 0; gap: 0; }
  .mk-sidebar { width: 58px; background: var(--m-surface); border-right: 1px solid var(--m-border); padding: 10px 8px; display: flex; flex-direction: column; gap: 7px; }
  .mk-main { flex: 1; padding: 10px; display: flex; flex-direction: column; gap: 7px; }
  .mk-dot { width: 12px; height: 12px; border-radius: 999px; background: var(--m-primary); display: inline-block; }
  .mk-nav { height: 7px; border-radius: 4px; background: var(--m-border); }
  .mk-nav-active { background: var(--m-primary); opacity: 0.85; }
  .mk-nav-short { width: 70%; }
  .mk-topbar { display: flex; justify-content: space-between; align-items: center; }
  .mk-title-bar { width: 42%; height: 9px; border-radius: 4px; background: var(--m-text); opacity: 0.85; display: inline-block; }
  .mk-btn { width: 42px; height: 16px; border-radius: calc(var(--m-radius) * 0.6); background: var(--m-primary); display: inline-block; }
  .mk-btn-ghost { width: 42px; height: 16px; border-radius: calc(var(--m-radius) * 0.6); border: 1px solid var(--m-border); background: var(--m-surface); display: inline-block; }
  .mk-btn-full { width: 100%; height: 20px; }
  .mk-row { display: flex; align-items: center; gap: 8px; background: var(--m-surface); border: 1px solid var(--m-border); border-radius: calc(var(--m-radius) * 0.7); padding: 8px; }
  .mk-pill { width: 10px; height: 10px; border-radius: 999px; background: var(--m-primary); flex-shrink: 0; }
  .mk-pill-accent { background: var(--m-accent); }
  .mk-line { height: 7px; border-radius: 4px; background: var(--m-muted); opacity: 0.35; flex: 1; }
  .mk-w45 { flex: 0 0 45%; width: 45%; }
  .mk-w55 { flex: 0 0 55%; width: 55%; }
  .mk-w60 { flex: 0 0 60%; width: 60%; }
  .mk-tag { width: 26px; height: 10px; border-radius: 999px; background: var(--m-border); }
  .mk-saas-nav { display: flex; align-items: center; justify-content: space-between; padding-bottom: 6px; border-bottom: 1px solid var(--m-border); }
  .mk-logo { width: 24px; height: 10px; border-radius: 4px; background: var(--m-text); }
  .mk-nav-links { display: flex; gap: 6px; }
  .mk-nav-links span { width: 20px; height: 6px; border-radius: 3px; background: var(--m-muted); opacity: 0.45; }
  .mk-saas-hero { padding: 10px 6px; display: flex; flex-direction: column; align-items: center; gap: 6px; }
  .mk-h1 { width: 72%; height: 14px; border-radius: 4px; background: var(--m-text); opacity: 0.9; }
  .mk-sub { width: 54%; height: 7px; border-radius: 4px; background: var(--m-muted); opacity: 0.5; }
  .mk-actions { display: flex; gap: 6px; margin-top: 2px; }
  .mk-grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; flex: 1; }
  .mk-card { background: var(--m-surface); border: 1px solid var(--m-border); border-radius: calc(var(--m-radius) * 0.8); min-height: 36px; }
  .mk-studio-body { display: grid; grid-template-columns: 1.5fr 1fr; gap: 8px; flex: 1; }
  .mk-canvas-box { background: var(--m-surface); border: 1px dashed var(--m-border); border-radius: calc(var(--m-radius) * 0.8); position: relative; min-height: 92px; }
  .mk-art { position: absolute; border-radius: calc(var(--m-radius) * 0.7); }
  .mk-art-1 { inset: 14px 36% 24px 14px; background: var(--m-primary); opacity: 0.82; }
  .mk-art-2 { inset: 34px 14px 14px 44%; background: var(--m-accent); opacity: 0.75; }
  .mk-inspector { background: var(--m-surface); border: 1px solid var(--m-border); border-radius: calc(var(--m-radius) * 0.8); padding: 9px; display: flex; flex-direction: column; gap: 8px; }
  .mk-swatch-row { display: flex; gap: 6px; }
  .mk-swatch-row span { width: 16px; height: 16px; border-radius: 5px; background: var(--m-primary); }
  .mk-swatch-row span:nth-child(2) { background: var(--m-accent); }
  .mk-swatch-row span:nth-child(3) { background: var(--m-text); }
  .mk-kpi-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; }
  .mk-kpi { background: var(--m-surface); border: 1px solid var(--m-border); border-radius: calc(var(--m-radius) * 0.7); padding: 8px; display: flex; flex-direction: column; gap: 6px; }
  .mk-num { width: 58%; height: 14px; border-radius: 4px; background: var(--m-text); opacity: 0.9; }
  .mk-chart { flex: 1; background: var(--m-surface); border: 1px solid var(--m-border); border-radius: calc(var(--m-radius) * 0.7); padding: 10px 10px 0; display: flex; align-items: flex-end; gap: 7px; min-height: 62px; }
  .mk-chart span { flex: 1; background: var(--m-primary); opacity: 0.82; border-radius: 4px 4px 0 0; }
  .mk-chart span:nth-child(even) { background: var(--m-accent); }
  .mk-ed-head { display: flex; flex-direction: column; gap: 6px; padding-bottom: 8px; border-bottom: 1px solid var(--m-border); }
  .mk-kicker { width: 22%; height: 6px; border-radius: 3px; background: var(--m-primary); display: inline-block; }
  .mk-ed-cols { display: grid; grid-template-columns: 1.5fr 1fr; gap: 10px; flex: 1; }
  .mk-ed-col { display: flex; flex-direction: column; gap: 8px; padding-top: 4px; }
  .mk-ed-side { display: flex; flex-direction: column; gap: 8px; }
  .mk-accent-bar { border-left: 3px solid var(--m-primary); min-height: 52px; }
  .mk-mobile { align-items: center; justify-content: center; }
  .mk-phone { width: 122px; background: var(--m-surface); border: 2px solid var(--m-text); border-radius: 18px; padding: 8px; display: flex; flex-direction: column; gap: 6px; }
  .mk-phone-notch { width: 34px; height: 4px; border-radius: 999px; background: var(--m-text); opacity: 0.35; margin: 0 auto 2px; }
  .mk-phone-head { display: flex; justify-content: space-between; align-items: center; }
  .mk-phone-card { padding: 7px; display: flex; flex-direction: column; gap: 5px; min-height: 30px; }
  .mk-phone-tabbar { display: flex; justify-content: space-around; padding-top: 4px; border-top: 1px solid var(--m-border); }
  .mk-phone-tabbar span { width: 14px; height: 5px; border-radius: 3px; background: var(--m-border); }
  .mk-phone-tabbar span.active { background: var(--m-primary); }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }
  }
</style>
</head>
<body data-initial-tab="${escapeHtml(resolvedTab)}" data-preview-mode="light">
  <main class="shell">
    <header class="hero">
      <div>
        <div class="kicker">Visual Design Explorer · ${escapeHtml(data.project.platform || 'web')}</div>
        <h1>${escapeHtml(data.project.name)}</h1>
        ${data.project.summary ? `<p class="muted">${escapeHtml(data.project.summary)}</p>` : ''}
      </div>
      <div class="controls">
        <div class="tablist" role="tablist" aria-label="Explorer sections">
          <button type="button" class="tab-btn" role="tab" id="tab-styles" aria-controls="panel-styles" aria-selected="${resolvedTab === 'styles'}" data-tab="styles">Style Directions</button>
          <button type="button" class="tab-btn" role="tab" id="tab-palettes" aria-controls="panel-palettes" aria-selected="${resolvedTab === 'palettes'}" data-tab="palettes">Color Palettes</button>
        </div>
        ${hasDark ? `
        <div class="theme-toggle" data-theme-toggle="enabled" role="group" aria-label="Palette preview mode">
          <button type="button" class="theme-btn" data-mode="light" aria-pressed="true">Light</button>
          <button type="button" class="theme-btn" data-mode="dark" aria-pressed="false">Dark</button>
        </div>` : ''}
      </div>
    </header>

    <section id="panel-styles" class="tabpanel${resolvedTab === 'styles' ? ' active' : ''}" role="tabpanel" aria-labelledby="tab-styles">
      ${styles.length > 0 ? `<div class="grid">${styleCardsHtml}</div>${renderBlendCard(data.blend, styles[0].preview)}${renderComparisonTable(styles)}${renderSources(data.sources)}` : '<div class="empty-tab">No style directions included in this explorer yet.</div>'}
    </section>

    <section id="panel-palettes" class="tabpanel${resolvedTab === 'palettes' ? ' active' : ''}" role="tabpanel" aria-labelledby="tab-palettes">
      ${palettes.length > 0 ? `<div class="grid">${paletteCardsHtml}</div>` : '<div class="empty-tab">Color palettes will appear here at Stop 2 after a style direction is selected.</div>'}
    </section>
  </main>

  <div class="selection-bar" id="selection-bar" role="status" aria-live="polite">
    <span id="selection-label">Selected:</span>
    <code id="selection-code"></code>
    <button type="button" class="copy-btn" id="selection-copy">Copy snippet</button>
  </div>

<script>
(function () {
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-tab]'));
  var panels = {
    styles: document.getElementById('panel-styles'),
    palettes: document.getElementById('panel-palettes'),
  };
  function activateTab(name, updateHash) {
    if (!panels[name]) return;
    tabs.forEach(function (btn) {
      var active = btn.getAttribute('data-tab') === name;
      btn.setAttribute('aria-selected', String(active));
    });
    Object.keys(panels).forEach(function (key) {
      panels[key].classList.toggle('active', key === name);
    });
    if (updateHash && history.replaceState) {
      history.replaceState(null, '', '#' + name);
    }
  }
  tabs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activateTab(btn.getAttribute('data-tab'), true);
    });
  });
  if (location.hash === '#palettes') activateTab('palettes', false);
  else if (location.hash === '#styles') activateTab('styles', false);

  var modeBtns = Array.prototype.slice.call(document.querySelectorAll('[data-mode]'));
  modeBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var mode = btn.getAttribute('data-mode');
      document.body.setAttribute('data-preview-mode', mode);
      modeBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === btn));
      });
    });
  });

  var bar = document.getElementById('selection-bar');
  var selCode = document.getElementById('selection-code');
  var selCopy = document.getElementById('selection-copy');
  var currentSnippet = '';

  function copyText(text, btn) {
    if (!text) return;
    var done = function () {
      if (!btn) return;
      var prev = btn.textContent;
      btn.textContent = 'Copied';
      setTimeout(function () { btn.textContent = prev; }, 1200);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(done);
    } else {
      var ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      done();
    }
  }

  document.querySelectorAll('.selectable').forEach(function (card) {
    function select() {
      var group = card.getAttribute('data-select-group');
      document.querySelectorAll('.selectable[data-select-group="' + group + '"]').forEach(function (other) {
        other.classList.remove('selected');
        other.setAttribute('aria-pressed', 'false');
      });
      card.classList.add('selected');
      card.setAttribute('aria-pressed', 'true');
      currentSnippet = card.getAttribute('data-snippet') || '';
      selCode.textContent = currentSnippet;
      bar.classList.add('visible');
    }
    card.addEventListener('click', function (ev) {
      if (ev.target && ev.target.closest && ev.target.closest('.copy-btn')) return;
      select();
    });
    card.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        select();
      }
    });
  });

  document.querySelectorAll('.copy-btn[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      copyText(btn.getAttribute('data-copy'), btn);
    });
  });
  selCopy.addEventListener('click', function () { copyText(currentSnippet, selCopy); });
})();
</script>
</body>
</html>
`;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }
  const inputPath = path.resolve(opts.input);
  const outPath = path.resolve(opts.out);
  const raw = fs.readFileSync(inputPath, 'utf8');
  let data;
  try {
    data = JSON.parse(raw);
  } catch (err) {
    throw new Error(`Invalid JSON in ${inputPath}: ${err.message}`);
  }
  const html = renderExplorerHtml(data, { initialTab: opts.tab });
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf8');
  process.stdout.write(`Wrote ${outPath}\n`);
}

try {
  main();
} catch (err) {
  process.stderr.write(`render-explorer error: ${err.message}\n`);
  process.exit(1);
}
