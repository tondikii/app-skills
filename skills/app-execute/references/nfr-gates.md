# NFR, Accessibility & Security Gates

Run the checks that match the project archetype at the Milestone Exit Gate (and in CI where noted).

## 1. Accessibility — axe (`@axe-core/playwright`, web)
```ts
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('home passes automated WCAG checks', async ({ page }) => {
  await page.goto('/');
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa']).analyze();
  const bad = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad).toEqual([]);
});
```
Gate: **0 WCAG violations** on key screens and representative open/error states.

## 2. Visual quality and interaction (UI)

At the Exit Gate review layout, hierarchy, typography and density alongside the corresponding prototype PNGs. Check WCAG 2.2 AA against the actual screens and states, including contrast, visible/unobscured focus, keyboard travel, focus containment and restoration, Escape, reduced motion, reflow and 44×44 CSS px touch targets. For web axe checks select WCAG 2.0/2.1/2.2 A and AA tags and resolve violations. Use native accessibility tools for native screens. Pinned `npx --yes impeccable@4.13.20 detect src/` can diagnose remaining visual issues.

### Deep Accessibility Manual Spot Check *(beyond axe)*
- Screen reader smoke test on critical flows (VoiceOver / TalkBack / NVDA): landmarks, form errors, and `aria-live` status/toast announcements.
- Skip-to-content link, roving tabindex for toolbars/tabs, and keyboard alternative for drag-and-drop/swipe actions.
- 200% browser zoom / 320px reflow without loss of content or clipped dialogs.
- `forced-colors: active` and `prefers-reduced-motion: reduce` remain usable.

## 3. Performance, Bundle Size & Async Resilience (web)
- Lighthouse CI (`npx --yes @lhci/cli@0.18.0 autorun` with `.lighthouserc.json`) against the thresholds in `docs/SPEC.md` `NFR-*`.
- Bundle size check (framework build output or `size-limit`) against `NFR-*` budget.
- Default Web Core Web Vitals targets when `NFR-*` does not override: `LCP <= 2.5s`, `CLS <= 0.1`, `INP <= 200ms`, `TTFB <= 800ms`. Check image dimensions/formats (WebP/AVIF), font loading/subsetting, and list virtualization for large collections.
- Async resilience: `AbortController` or stale-response guarding on rapid search/filter changes, double-submit prevention on mutations, and isolated error boundaries for partial failures.

## 4. Mobile NFR & Store Readiness *(mobile archetypes)*
- Measure cold-start time, binary/bundle size, and frame drops (60/120fps target) on representative hardware/emulator.
- Verify Dynamic Type / system font scaling, orientation policy, and dark/light status bar contrast.
- Before store release: confirm Privacy Labels / Play Data Safety inventory, in-app account deletion (if accounts exist), signing/keystore readiness, and API min-version / force-update strategy if backend is versioned.

## 5. Dependency Audit & Conditional Platform Gates
- Node: `npm audit --audit-level=high` / `pnpm audit --audit-level=high`
- Python: `pip-audit` | Go: `govulncheck ./...` | Rust: `cargo audit`
Gate: **0 high/critical** unmitigated vulnerabilities (document justified exceptions in `.agents/decisions.md`).
- **SEO & web platform *(public web)*:** verify `<title>`, meta description, canonical URL, Open Graph/social image, `robots.txt`, `sitemap.xml`, favicon, and `webmanifest` where applicable.
- **i18n / RTL *(multi-locale)*:** verify externalized strings, `Intl.*` date/number/currency formatting, ~30–40% string-expansion resilience, and logical CSS properties when RTL is scoped.
- **Security / Privacy / AI eval *(as scoped)*:** verify active gates from [security-and-privacy.md](../../app-architect/references/security-and-privacy.md) (security headers, rate limiting, PII redaction, account deletion, and golden CI eval set for LLM features).
