# NFR, Accessibility & Security Gates

## 1. Accessibility — axe (`@axe-core/playwright`, web)
```ts
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('home passes WCAG AA', async ({ page }) => {
  await page.goto('/');
  const res = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'])
    .analyze();
  expect(res.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
});
```
Gate: **0 serious/critical** on key/open/error states *(prototype `check-prototype.mjs` rejects any severity)*.

## 2. Deep A11y Spot Check
- Visual QA vs prototype PNGs: [exit-gate-report.md](exit-gate-report.md#visual-qa-rule); craft: [motion-and-anti-slop.md](../../app-design/references/motion-and-anti-slop.md).
- Screen reader smoke (VoiceOver/TalkBack/NVDA): landmarks, form errors, `aria-live` toasts.
- Skip-to-content, roving tabindex, keyboard alt for drag/swipe, 200% zoom / 320px reflow, `forced-colors: active`, `prefers-reduced-motion: reduce`.

## 3. Web Performance & Resilience
- Lighthouse CI (`npx --yes @lhci/cli@0.18.0 autorun` + `.lighthouserc.json`) against `NFR-*` + bundle budget (`size-limit`/build stats).
- Default CWV: `LCP <= 2.5s`, `CLS <= 0.1`, `INP <= 200ms`, `TTFB <= 800ms`; WebP/AVIF, font subsetting, virtualized lists.
- `AbortController`/stale-response guard on rapid filters, double-submit guard, scoped error boundaries.

## 4. Mobile NFR
- Cold-start, bundle/binary size, 60/120fps, Dynamic Type, orientation, status bar contrast; store gates: [platform-checklists.md](platform-checklists.md).

## 5. Audit & Conditional Gates
- `npm/pnpm audit --audit-level=high` · `pip-audit` · `govulncheck ./...` · `cargo audit` (**0 high/crit** unmitigated; waivers in `.agents/decisions.md`).
- Conditional: [platform-checklists.md](platform-checklists.md) · [advanced-testing.md](advanced-testing.md) · [security-and-privacy.md](../../app-architect/references/security-and-privacy.md).
