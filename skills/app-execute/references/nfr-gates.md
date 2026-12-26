# NFR, Accessibility & Security Gates

Run matching checks at the Milestone Exit Gate (and in CI where noted).

## 1. Accessibility — axe (`@axe-core/playwright`, web)
```ts
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('home passes automated WCAG checks', async ({ page }) => {
  await page.goto('/');
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa'])
    .analyze();
  expect(results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
});
```
Gate: **0 serious/critical WCAG violations** on key screens and representative open/error states *(prototype checks in `check-prototype.mjs` reject any axe violation severity)*.

## 2. Visual & Deep Accessibility Spot Check *(beyond axe + `check-prototype.mjs`)*
Compare layout, hierarchy, typography, and density beside prototype PNGs (craft rules in [motion-and-anti-slop.md](../../app-design/references/motion-and-anti-slop.md)).
- Screen reader smoke test (VoiceOver / TalkBack / NVDA): landmarks, form errors, `aria-live` status/toast announcements.
- Skip-to-content link, roving tabindex for toolbars/tabs, keyboard alternative for drag/swipe.
- 200% zoom / 320px reflow without loss of content or clipped dialogs; `forced-colors: active` and `prefers-reduced-motion: reduce` usable.

## 3. Performance, Bundle & Async Resilience *(web)*
- Lighthouse CI (`npx --yes @lhci/cli@0.18.0 autorun` with `.lighthouserc.json`) against `NFR-*` thresholds.
- Bundle budget check (build output or `size-limit`).
- Default CWV (if `NFR-*` omits overrides): `LCP <= 2.5s`, `CLS <= 0.1`, `INP <= 200ms`, `TTFB <= 800ms`. Check responsive images (WebP/AVIF), font subsetting, and virtualization for large lists.
- Async resilience: `AbortController`/stale-response guard on rapid filters, double-submit prevention, isolated error boundaries.

## 4. Mobile NFR *(mobile archetypes)*
- Cold-start time, binary/bundle size, and 60/120fps smoothness on representative hardware/emulator.
- Dynamic Type/font scaling, orientation policy, dark/light status bar contrast.
- Store readiness checklist: [platform-checklists.md](platform-checklists.md).

## 5. Audit & Conditional Gates
- Node: `npm audit --audit-level=high` / `pnpm audit --audit-level=high` | Python: `pip-audit` | Go: `govulncheck ./...` | Rust: `cargo audit`. Gate: **0 high/critical** unmitigated vulnerabilities (justified exceptions in `.agents/decisions.md`).
- Conditional: [platform-checklists.md](platform-checklists.md) (SEO/i18n/RTL/store), [advanced-testing.md](advanced-testing.md) (VRT, contract, `k6`, `fast-check`), [security-and-privacy.md](../../app-architect/references/security-and-privacy.md) (headers, rate limits, PII, deletion, AI eval set).
