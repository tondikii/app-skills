// Copy beside index.html. Run from the project root.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const prototypeDir = path.resolve('docs/design/prototype');
const index = 'docs/design/prototype/index.html';
const viewports = {
  desktop: { width: 1440, height: 900 },
  tablet: { width: 768, height: 1024 },
  mobile: { width: 390, height: 844 },
};
const wcagTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'];
const autoProbeControls = true;

// Add every default screen and representative viewport, theme and overlay variants.
// Multi-surface apps may link any *.html directly under docs/design/prototype/ (e.g. web.html, mobile.html, desktop.html).
const captures = [
  // { link: index + '?screen=SCR-01&state=populated&theme=light', viewport: 'desktop', canonical: true },
  // { link: 'docs/design/prototype/mobile.html?screen=SCR-01&state=filter-open&theme=dark', viewport: 'mobile' },
];

// Add UI-driven assertions for every scoped FLW, including recovery and keyboard behavior.
const flows = [
  // { id: 'FLW-01', start: captures[0], async run(page) { ... } },
];

// Optional custom assertions for specific controls. Remaining visible enabled button/a[href]
// controls are auto-probed for observable effects (use data-probe-skip only if covered exclusively by flows).
const controls = [
  // { start: captures[0], selector: '[data-control="save"]', async effect(page) { ... } },
];

function captureCase({ link, viewport, canonical = false, core = false }) {
  const [file, query] = (link || '').split('?');
  const resolved = path.resolve(file || '');
  assert.ok(
    path.dirname(resolved) === prototypeDir && resolved.toLowerCase().endsWith('.html'),
    'Use a project prototype HTML deep link under docs/design/prototype/',
  );
  assert.ok(Object.hasOwn(viewports, viewport), 'Choose --viewport=desktop, tablet, or mobile');
  const url = pathToFileURL(resolved);
  url.search = query || '';
  const screen = url.searchParams.get('screen');
  const state = url.searchParams.get('state');
  const theme = url.searchParams.get('theme');
  assert.match(screen || '', /^SCR-[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/);
  assert.match(state || '', /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert.match(theme || '', /^(light|dark)$/);
  const suffix = canonical || state === 'populated' ? '' : `--${state}`;
  return { url, viewport, file: `${screen}-${viewport}-${theme}${suffix}.png`, screen, state, theme, canonical, core };
}

function attachErrorListeners(page, errors) {
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });
  page.on('requestfailed', (req) => {
    errors.push(`requestfailed: ${req.url()} (${req.failure()?.errorText || 'unknown'})`);
  });
}

async function waitForView(page, view) {
  await page.locator(`[data-screen="${view.screen}"][data-state="${view.state}"][data-theme="${view.theme}"]`)
    .waitFor({ state: 'visible', timeout: 5000 });
}

async function acquireContext(pool, browser, key, options) {
  const bucket = pool.get(key) || [];
  pool.set(key, bucket);
  return bucket.pop() || browser.newContext(options);
}

function releaseContext(pool, key, context) {
  const bucket = pool.get(key) || [];
  pool.set(key, bucket);
  bucket.push(context);
}

async function openView(contextPool, browser, view, run, { reducedMotion = 'no-preference' } = {}) {
  const key = `${view.viewport}|${view.theme}|${reducedMotion}`;
  const context = await acquireContext(contextPool, browser, key, {
    viewport: viewports[view.viewport], colorScheme: view.theme,
    hasTouch: view.viewport === 'mobile' || view.viewport === 'tablet',
    reducedMotion,
  });
  let page;
  let reusable = true;
  try {
    page = await context.newPage();
    const errors = [];
    attachErrorListeners(page, errors);
    await page.goto(view.url.href);
    await waitForView(page, view);
    await run(page);
    assert.deepEqual(errors, [], `Runtime errors at ${view.url}`);
  } catch (err) {
    reusable = false;
    throw err;
  } finally {
    if (page) await page.close().catch(() => {});
    if (reusable) {
      await context.clearCookies().catch(() => {});
      releaseContext(contextPool, key, context);
    } else {
      await context.close().catch(() => {});
    }
  }
}

async function runPool(items, concurrency, fn) {
  const limit = Math.max(1, Math.min(concurrency, items.length || 1));
  let idx = 0;
  const workers = Array.from({ length: limit }, async () => {
    while (idx < items.length) {
      const cur = idx++;
      await fn(items[cur], cur);
    }
  });
  await Promise.all(workers);
}

async function scan(page, view) {
  const { violations } = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
  assert.deepEqual(violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
    [], `Axe reported violations in ${view.file}`);
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  assert.ok(overflow.scrollWidth <= overflow.innerWidth + 1,
    `Horizontal overflow in ${view.file}: scrollWidth=${overflow.scrollWidth} > innerWidth=${overflow.innerWidth}`);
  const brokenImages = await page.locator('img').evaluateAll((imgs) =>
    imgs.filter((img) => !img.closest('[inert], [aria-hidden=true]') && img.checkVisibility() && (!img.complete || img.naturalWidth === 0))
      .map((img) => img.getAttribute('src') || img.outerHTML),
  );
  assert.deepEqual(brokenImages, [], `Broken images in ${view.file}`);
  const craft = await page.evaluate((isMobile) => {
    const nativeControls = [];
    for (const el of document.querySelectorAll('select, input[type="date"]')) {
      if (el.closest('[inert], [aria-hidden="true"]') || !el.checkVisibility() || el.hasAttribute('data-native-allowed')) continue;
      nativeControls.push(el.tagName.toLowerCase() + (el.id ? `#${el.id}` : ''));
    }
    const smallInputs = [];
    const visiblePreviewChrome = [];
    if (isMobile) {
      for (const el of document.querySelectorAll('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="color"]):not([type="file"]), textarea')) {
        if (el.closest('[inert], [aria-hidden="true"]') || !el.checkVisibility()) continue;
        const size = parseFloat(getComputedStyle(el).fontSize) || 0;
        if (size < 16) smallInputs.push(`${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''} (${size}px)`);
      }
      for (const el of document.querySelectorAll('[data-preview-chrome]')) {
        if (el.checkVisibility()) visiblePreviewChrome.push(el.tagName.toLowerCase() + (el.id ? `#${el.id}` : ''));
      }
    }
    const bodyText = (document.body?.innerText || '').trim();
    const slopMatches = [];
    for (const pattern of [
      { label: 'lorem ipsum', re: /\blorem ipsum\b/i },
      { label: 'placeholder marker', re: /\b(?:TODO|TBD|FIXME)\b/ },
      { label: 'AI filler copy', re: /\b(?:empower your workflow|unlock seamless|effortlessly manage|supercharge your|revolutionize your|seamlessly streamline|elevate your experience|next-gen platform)\b/i },
    ]) {
      const m = bodyText.match(pattern.re);
      if (m) slopMatches.push(`${pattern.label}: "${m[0]}"`);
    }
    const emojiRe = /\p{Extended_Pictographic}/u;
    const emojiControls = [];
    for (const el of document.querySelectorAll('button, a[href], [role="tab"], [role="menuitem"]')) {
      if (el.closest('[inert], [aria-hidden="true"], [data-preview-chrome], [data-emoji-allowed]') || !el.checkVisibility()) continue;
      const text = (el.innerText || el.textContent || '').trim();
      if (emojiRe.test(text)) {
        emojiControls.push(`${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}: "${text.slice(0, 32)}"`);
      }
    }
    const hasTokensLink = [...document.querySelectorAll('link[rel="stylesheet"]')].some((l) => /(?:^|\/)tokens\.css(?:\?|$)/i.test(l.getAttribute('href') || ''));
    let missingTokens = false;
    if (hasTokensLink) {
      const cs = getComputedStyle(document.documentElement);
      missingTokens = !cs.getPropertyValue('--color-primary').trim() && !cs.getPropertyValue('--color-surface').trim();
    }
    return { nativeControls, smallInputs, visiblePreviewChrome, slopMatches, emojiControls, missingTokens };
  }, view.viewport === 'mobile');
  assert.deepEqual(craft.nativeControls, [], `Raw native control in ${view.file} (use accessible custom primitive or mark data-native-allowed)`);
  assert.deepEqual(craft.smallInputs, [], `Mobile input font-size below 16px (triggers iOS zoom) in ${view.file}`);
  assert.deepEqual(craft.visiblePreviewChrome, [], `Desktop preview chrome [data-preview-chrome] must be hidden at mobile viewport in ${view.file}`);
  assert.deepEqual(craft.slopMatches, [], `Placeholder or cliché copy in ${view.file}`);
  assert.deepEqual(craft.emojiControls, [], `Emoji UI icon in ${view.file} (use SVG icon or mark data-emoji-allowed)`);
  assert.equal(craft.missingTokens, false, `tokens.css linked in ${view.file} but neither --color-primary nor --color-surface is defined on :root`);
  if (view.viewport === 'mobile') {
    const small = await page.locator('button, a[href], input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab], [role=option], [role=menuitem], [role=checkbox], [role=switch], [role=radio]').evaluateAll(
      (controls) => controls.filter((control) => {
        if (control.closest('[inert], [aria-hidden=true], [data-preview-chrome]') || !control.checkVisibility()) return false;
        const { width, height } = control.getBoundingClientRect();
        return width < 44 || height < 44;
      }).map((control) => control.getAttribute('aria-label') || control.innerText || control.outerHTML),
    );
    assert.deepEqual(small, [], `Touch targets below 44×44 CSS px in ${view.file}`);
  }
}

async function checkReducedMotion(page, view) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  try {
    const offending = await page.evaluate((maxAllowed) => {
      const parse = (value) => Math.max(0, ...String(value || '0s').split(',').map((part) => {
        const s = part.trim();
        if (s.endsWith('ms')) return parseFloat(s) / 1000 || 0;
        if (s.endsWith('s')) return parseFloat(s) || 0;
        return 0;
      }));
      const bad = [];
      for (const el of document.querySelectorAll('*')) {
        if (!el.checkVisibility() || el.closest('[data-motion="essential"], [role="progressbar"], [aria-hidden="true"]')) continue;
        const cs = getComputedStyle(el);
        const tDur = parse(cs.transitionDuration);
        const aDur = cs.animationName && cs.animationName !== 'none' ? parse(cs.animationDuration) : 0;
        if (tDur > maxAllowed || aDur > maxAllowed) {
          bad.push(`${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''} (transition=${cs.transitionDuration}, animation=${cs.animationName} ${cs.animationDuration})`);
        }
      }
      return bad;
    }, 0.01);
    assert.deepEqual(offending, [], `Unguarded motion under prefers-reduced-motion: reduce in ${view.file} (add @media (prefers-reduced-motion: reduce) guard)`);
  } finally {
    await page.emulateMedia({ reducedMotion: 'no-preference' }).catch(() => {});
  }
}

function controlCases(view) {
  return controls.filter((item) => {
    const start = captureCase(item.start);
    return start.url.href === view.url.href && start.viewport === view.viewport;
  });
}

async function listAutoProbeTargets(page, explicitSelectors) {
  if (!autoProbeControls) return [];
  return page.evaluate((sels) => {
    const list = [];
    for (const el of document.querySelectorAll('button, a[href]')) {
      if (el.disabled || !el.checkVisibility()) continue;
      if (el.closest('[inert], [aria-hidden="true"], [aria-disabled="true"], [data-preview-chrome], [data-probe-skip]')) continue;
      if (sels.some((sel) => { try { return el.matches(sel); } catch { return false; } })) continue;
      const label = (el.getAttribute('aria-label') || el.innerText || el.id || el.tagName.toLowerCase()).trim().replace(/\s+/g, ' ').slice(0, 60);
      list.push(label || el.tagName.toLowerCase());
    }
    return list;
  }, explicitSelectors);
}

async function installFastObserver(page) {
  return page.evaluate(() => {
    const el = document.activeElement;
    const focusKey = el ? `${el.tagName}:${el.id || ''}:${el.getAttribute('role') || ''}:${(el.textContent || '').trim().slice(0, 32)}` : '';
    const snap = {
      url: location.href.replace(/#$/, ''),
      storage: JSON.stringify(localStorage),
      focusKey,
    };
    window.__protoMutated = false;
    if (window.__protoObs) window.__protoObs.disconnect();
    const obs = new MutationObserver(() => { window.__protoMutated = true; });
    obs.observe(document.documentElement, { childList: true, subtree: true, attributes: true, characterData: true });
    window.__protoObs = obs;
    return snap;
  });
}

async function waitForFastEffect(page, before, clickedFocusKey, eventState, timeoutMs) {
  if (eventState.fired) return true;
  const check = async () => page.evaluate(({ b, cfk }) => {
    if (window.__protoMutated) return true;
    if (location.href.replace(/#$/, '') !== b.url) return true;
    if (JSON.stringify(localStorage) !== b.storage) return true;
    const el = document.activeElement;
    const fk = el ? `${el.tagName}:${el.id || ''}:${el.getAttribute('role') || ''}:${(el.textContent || '').trim().slice(0, 32)}` : '';
    return fk !== b.focusKey && fk !== cfk;
  }, { b: before, cfk: clickedFocusKey });

  if (await check()) return true;
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (eventState.fired) return true;
    await page.waitForTimeout(25);
    if (eventState.fired || await check()) return true;
  }
  return eventState.fired || await check();
}

async function probeClickEffect(page, view, locator, label, effectFn, eventState, timeoutMs) {
  const before = await installFastObserver(page);
  const clickedFocusKey = await locator.evaluate((el) =>
    `${el.tagName}:${el.id || ''}:${el.getAttribute('role') || ''}:${(el.textContent || '').trim().slice(0, 32)}`,
  );
  eventState.fired = false;
  await locator.click();
  if (effectFn) await effectFn(page);
  const changed = await waitForFastEffect(page, before, clickedFocusKey, eventState, timeoutMs);
  await page.evaluate(() => { if (window.__protoObs) { window.__protoObs.disconnect(); window.__protoObs = null; } }).catch(() => {});
  assert.ok(changed, `No observable effect for ${label} in ${view.file}`);
}

async function canReuseProbePage(page, view, explicitSelectors, targetIndex) {
  return page.evaluate(({ expectedUrl, screen, state, theme, sels, idx }) => {
    if (location.href.replace(/#$/, '') !== expectedUrl.replace(/#$/, '')) return false;
    const viewEl = document.querySelector(`[data-screen="${screen}"][data-state="${state}"][data-theme="${theme}"]`);
    if (!viewEl || !viewEl.checkVisibility()) return false;
    for (const overlay of document.querySelectorAll('[role="dialog"], [aria-modal="true"]')) {
      if (overlay.checkVisibility()) return false;
    }
    const candidates = [];
    for (const el of document.querySelectorAll('button, a[href]')) {
      if (el.disabled || !el.checkVisibility()) continue;
      if (el.closest('[inert], [aria-hidden="true"], [aria-disabled="true"], [data-preview-chrome], [data-probe-skip]')) continue;
      if (sels.some((sel) => { try { return el.matches(sel); } catch { return false; } })) continue;
      candidates.push(el);
    }
    return Boolean(candidates[idx]);
  }, { expectedUrl: view.url.href, screen: view.screen, state: view.state, theme: view.theme, sels: explicitSelectors, idx: targetIndex });
}

async function probeViewControls(contextPool, browser, view, explicitCases, autoLabels, timeoutMs, fastProbe = false) {
  const key = `${view.viewport}|${view.theme}|no-preference`;
  const context = await acquireContext(contextPool, browser, key, {
    viewport: viewports[view.viewport], colorScheme: view.theme,
    hasTouch: view.viewport === 'mobile' || view.viewport === 'tablet',
  });
  let page;
  let reusable = true;
  try {
    page = await context.newPage();
    const errors = [];
    const eventState = { fired: false };
    attachErrorListeners(page, errors);
    page.on('popup', () => { eventState.fired = true; });
    page.on('download', () => { eventState.fired = true; });
    page.on('dialog', (dialog) => {
      eventState.fired = true;
      dialog.dismiss().catch(() => {});
    });

    const resetView = async (first) => {
      if (!first) {
        try { await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); }); } catch { /* ignore cross-origin/about:blank */ }
      }
      await page.goto(view.url.href);
      await waitForView(page, view);
    };

    let first = true;
    for (const item of explicitCases) {
      assert.equal(typeof item.effect, 'function', `Missing effect assertion for ${item.selector}`);
      await resetView(first);
      first = false;
      const control = page.locator(item.selector);
      assert.equal(await control.count(), 1, `Control selector must match exactly once: ${item.selector}`);
      await probeClickEffect(page, view, control, item.selector, item.effect, eventState, timeoutMs);
    }

    const explicitSelectors = explicitCases.map((item) => item.selector);
    for (let i = 0; i < autoLabels.length; i++) {
      const reuse = fastProbe && !first && await canReuseProbePage(page, view, explicitSelectors, i);
      if (!reuse) {
        await resetView(first);
      }
      first = false;
      const marked = await page.evaluate(({ sels, targetIndex }) => {
        for (const prev of document.querySelectorAll('[data-__probe-target]')) prev.removeAttribute('data-__probe-target');
        const candidates = [];
        for (const el of document.querySelectorAll('button, a[href]')) {
          if (el.disabled || !el.checkVisibility()) continue;
          if (el.closest('[inert], [aria-hidden="true"], [aria-disabled="true"], [data-preview-chrome], [data-probe-skip]')) continue;
          if (sels.some((sel) => { try { return el.matches(sel); } catch { return false; } })) continue;
          candidates.push(el);
        }
        const target = candidates[targetIndex];
        if (!target) return false;
        target.setAttribute('data-__probe-target', '1');
        return true;
      }, { sels: explicitSelectors, targetIndex: i });
      assert.ok(marked, `Auto-probe target #${i} (${autoLabels[i]}) vanished in ${view.file}`);
      const label = `auto-probed control "${autoLabels[i]}"`;
      await probeClickEffect(page, view, page.locator('[data-__probe-target="1"]'), label, null, eventState, timeoutMs);
    }

    assert.deepEqual(errors, [], `Runtime errors while probing controls at ${view.url}`);
  } catch (err) {
    reusable = false;
    throw err;
  } finally {
    if (page) await page.close().catch(() => {});
    if (reusable) {
      await context.clearCookies().catch(() => {});
      releaseContext(contextPool, key, context);
    } else {
      await context.close().catch(() => {});
    }
  }
}

const boolFlags = new Set();
const flags = new Map();
for (const arg of process.argv.slice(2)) {
  if (arg === '--full-probe' || arg === '--fast-probe' || arg === '--no-screenshots') {
    boolFlags.add(arg);
    continue;
  }
  const equal = arg.indexOf('=');
  assert.ok(equal > 0, `Expected --name=value, got ${arg}`);
  const flag = arg.slice(0, equal);
  assert.ok(['--link', '--viewport', '--only', '--concurrency', '--probe-timeout', '--screenshots'].includes(flag), `Unknown flag ${flag}`);
  flags.set(flag, arg.slice(equal + 1));
}
const fullProbe = boolFlags.has('--full-probe');
const fastProbe = boolFlags.has('--fast-probe');
const screenshotsMode = boolFlags.has('--no-screenshots')
  ? 'none'
  : (flags.has('--screenshots') ? flags.get('--screenshots') : 'all');
assert.ok(['core', 'all', 'none'].includes(screenshotsMode), `Invalid --screenshots value "${screenshotsMode}" (expected core, all, or none)`);
const noScreenshots = screenshotsMode === 'none';
const probeTimeoutMs = flags.has('--probe-timeout') ? Number(flags.get('--probe-timeout')) : 300;
assert.ok(Number.isInteger(probeTimeoutMs) && probeTimeoutMs >= 50, '--probe-timeout must be an integer >= 50');
const concurrency = flags.has('--concurrency')
  ? Number(flags.get('--concurrency'))
  : Math.min(4, os.availableParallelism?.() || 4);
assert.ok(Number.isInteger(concurrency) && concurrency >= 1, '--concurrency must be a positive integer');
const extra = flags.has('--link');
assert.ok(extra === flags.has('--viewport') && !(extra && flags.has('--only')), 'Use --link with --viewport, or use --only');
const allViews = captures.map(captureCase);
assert.equal(new Set(allViews.map((view) => view.file)).size, allViews.length, 'Duplicate screenshot filenames');
const only = flags.has('--only') ? flags.get('--only').split(',').map((s) => s.trim()).filter(Boolean) : null;
if (only) {
  assert.ok(only.length > 0 && only.every((file) => allViews.some((view) => view.file === file)), 'Unknown --only screenshot');
}
if (!extra) {
  assert.ok(allViews.length, 'Fill in capture cases from FLOWS.md');
  assert.ok(flows.length, 'Fill in flow cases from FLOWS.md');
  const source = await fs.readFile('docs/FLOWS.md', 'utf8');
  for (const id of new Set(source.match(/\bSCR-[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*\b/g) || []))
    assert.ok(allViews.some((view) => view.screen === id), 'Missing screen capture: ' + id);
  for (const id of new Set(source.match(/\bFLW-[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*\b/g) || []))
    assert.ok(flows.some((flow) => flow.id === id && typeof flow.run === 'function'), 'Missing flow case: ' + id);
}

// Run DESIGN.md lint concurrently with Chromium launch.
const lintPromise = new Promise((resolve, reject) => {
  const child = spawn(process.execPath, [
    fileURLToPath(import.meta.resolve('@google/design.md')), 'lint', 'DESIGN.md',
  ], { stdio: 'inherit', shell: false });
  const timer = setTimeout(() => { child.kill('SIGTERM'); reject(new Error('DESIGN.md lint timed out')); }, 30000);
  child.on('error', (err) => { clearTimeout(timer); reject(err); });
  child.on('close', (status) => { clearTimeout(timer); resolve(status); });
});
const browserPromise = chromium.launch();
const [lintStatus, browser] = await Promise.all([lintPromise, browserPromise]);
const contextPool = new Map();
const checked = extra
  ? [captureCase({ link: flags.get('--link'), viewport: flags.get('--viewport') })]
  : only
    ? allViews.filter((view) => only.includes(view.file))
    : allViews;
const activeFlows = extra
  ? []
  : only
    ? flows.filter((flow) => only.includes(captureCase(flow.start).file))
    : flows;
const screenshotFiles = new Set();
if (screenshotsMode === 'core') {
  const flagged = checked.filter((view) => view.core || view.canonical);
  if (flagged.length > 0) {
    for (const view of flagged) screenshotFiles.add(view.file);
  } else {
    const seenScreens = new Set();
    for (const view of checked) {
      if (!seenScreens.has(view.screen)) {
        seenScreens.add(view.screen);
        screenshotFiles.add(view.file);
      }
    }
  }
}
try {
  assert.equal(lintStatus, 0, 'DESIGN.md lint failed');
  if (!noScreenshots) await fs.mkdir('docs/design/screens', { recursive: true });
  if (activeFlows.length) {
    await runPool(activeFlows, concurrency, async (flow) => {
      await openView(contextPool, browser, captureCase(flow.start), (page) => flow.run(page));
      console.log(`PASS ${flow.id}`);
    });
  }
  const probedKeys = new Set();
  const probeJobs = [];
  await runPool(checked, concurrency, async (view) => {
    const cases = extra ? [] : controlCases(view);
    const dedupeKey = `${view.url.pathname}|${view.screen}|${view.state}`;
    const shouldAutoProbe = !extra && (fullProbe || !probedKeys.has(dedupeKey));
    if (shouldAutoProbe) probedKeys.add(dedupeKey);
    let autoLabels = [];
    await openView(contextPool, browser, view, async (page) => {
      if (shouldAutoProbe) autoLabels = await listAutoProbeTargets(page, cases.map((item) => item.selector));
      await scan(page, view);
      if (screenshotsMode === 'all' || (screenshotsMode === 'core' && screenshotFiles.has(view.file))) {
        await page.screenshot({ path: path.join('docs/design/screens', view.file), animations: 'disabled' });
      }
      await checkReducedMotion(page, view);
    });
    if (!extra && (cases.length || autoLabels.length)) {
      probeJobs.push({ view, cases, autoLabels });
    } else {
      console.log(`PASS ${view.file}`);
    }
  });
  if (probeJobs.length) {
    await runPool(probeJobs, concurrency, ({ view, cases, autoLabels }) =>
      probeViewControls(contextPool, browser, view, cases, autoLabels, probeTimeoutMs, fastProbe),
    );
    for (const { view } of probeJobs) console.log(`PASS ${view.file}`);
  }
} finally {
  for (const bucket of contextPool.values()) {
    await Promise.all(bucket.map((ctx) => ctx.close().catch(() => {})));
  }
  await browser.close();
}
