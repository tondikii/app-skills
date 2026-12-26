import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

export async function openBrowser() {
  const requireFromProject = createRequire(path.resolve('package.json'));
  let chromium;
  try {
    ({ chromium } = requireFromProject('playwright'));
  } catch (error) {
    throw new Error('Install Playwright in the project and run npx playwright install chromium.', { cause: error });
  }
  return chromium.launch();
}

export function captureGate({ url, status, title, heading, text, challenge, password, paywall }) {
  if ([401, 402, 403, 407, 429, 451, 503].includes(status)) return `HTTP ${status}`;
  const { pathname, hostname } = new URL(url);
  if (/^(?:accounts|login|auth|sso)\./i.test(hostname)
      || /(?:^|\/)(?:log[-_]?in|(?:workspace-)?sign[-_]?in|sign[-_]?up|auth|sso|paywall|captcha)(?:\/|$)/i.test(pathname)) return 'gated URL';
  if (challenge || /just a moment|security checkpoint|access denied|^login$|^sign in$|attention required/i.test(title)) return 'anti-bot challenge';
  if (/verify (?:that )?you are human|checking your browser|enable javascript and cookies to continue/i.test(text)) return 'human verification';
  if (password || /^(sign in|log in|sign up|authentication required)\b/i.test(heading)
      || /(?:sign in|log in) to (?:continue|view this|access this)/i.test(text)) return 'authentication';
  if (paywall || /subscribe to (?:continue|read|unlock)|members.only content|payment required/i.test(text)) return 'paywall';
  return null;
}

export async function capturePublicPage(page, url, { validateUrl, selector } = {}) {
  await page.route('**/*', async (route) => {
    const request = route.request();
    if (request.isNavigationRequest() && request.frame() === page.mainFrame()) {
      try {
        validateUrl?.(request.url());
        if (captureGate({ url: request.url() })) return route.abort();
      } catch {
        return route.abort();
      }
    }
    await route.continue();
  });
  const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
  async function checkAccess() {
    validateUrl?.(page.url());
    const signals = await page.evaluate(() => {
      const visible = (selector) => [...document.querySelectorAll(selector)].some((node) =>
        node.getClientRects().length && getComputedStyle(node).visibility !== 'hidden');
      return {
        title: document.title, heading: document.querySelector('h1')?.innerText.trim(),
        text: document.body?.innerText || '',
        password: visible('input[type=password], form[action*="/login"], form[action*="/signin"]'),
        challenge: visible('iframe[src*="captcha"], iframe[src*="challenges.cloudflare.com"], #challenge-form, [data-sitekey]'),
        paywall: visible('[data-paywall], [id*="paywall"], [class~="paywall"]'),
      };
    });
    const gate = captureGate({ url: page.url(), status: response?.status(), ...signals });
    if (gate) throw new Error(`Stopped at public capture gate: ${gate}`);
    if (!response?.ok()) throw new Error(`Public page returned HTTP ${response?.status() ?? 'unknown'}`);
  }
  await checkAccess();
  await page.waitForLoadState('load', { timeout: 5000 }).catch(() => {});
  const target = selector ? page.locator(selector).first() : null;
  if (target) await target.waitFor({ state: 'visible', timeout: 5000 });
  await checkAccess();
  const options = { type: 'png', animations: 'disabled', timeout: 10000 };
  const buf = target ? await target.screenshot(options) : await page.screenshot(options);
  await checkAccess();
  return { buf, url: page.url() };
}

export async function makeContactSheets(page, outDir, entries) {
  const hasLandscape = entries.some((entry) => entry.width > entry.height);
  const perSheet = hasLandscape ? 6 : 5;
  const cols = hasLandscape ? 3 : 5;
  const root = path.resolve(outDir);
  for (let offset = 0; offset < entries.length; offset += perSheet) {
    const images = entries.slice(offset, offset + perSheet).map((entry) => {
      if (typeof entry.file !== 'string' || !entry.file || path.isAbsolute(entry.file)) {
        throw new Error(`Invalid candidate file path: ${entry.file}`);
      }
      const filePath = path.resolve(root, entry.file);
      const rel = path.relative(root, filePath);
      if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
        throw new Error(`Candidate file path escapes output directory: ${entry.file}`);
      }
      return {
        id: entry.id,
        src: `data:image/${entry.format};base64,${fs.readFileSync(filePath).toString('base64')}`,
      };
    });
    await page.setContent(`<style>
      body { margin: 0; background: #f1f3f5; font: 14px system-ui; color: #111827; }
      main { display: grid; grid-template-columns: repeat(${cols}, 1fr); gap: 12px; padding: 16px; }
      figure { margin: 0; min-width: 0; }
      img { width: 100%; height: auto; max-height: 420px; object-fit: contain; background: white; border: 1px solid #d1d5db; border-radius: 6px; }
      figcaption { margin-top: 6px; font-weight: 600; overflow-wrap: anywhere; }
    </style><main></main>`);
    await page.evaluate(async (items) => {
      const main = document.querySelector('main');
      for (const { id, src } of items) {
        const figure = document.createElement('figure');
        const img = new Image();
        img.src = src;
        const label = document.createElement('figcaption');
        label.textContent = id;
        figure.append(img, label);
        main.append(figure);
      }
      await Promise.all([...document.images].map((img) => img.decode()));
    }, images);
    const file = path.join(outDir, `contact-sheet-${Math.floor(offset / perSheet) + 1}.png`);
    await page.locator('main').screenshot({ path: file });
    console.log(file);
  }
}
