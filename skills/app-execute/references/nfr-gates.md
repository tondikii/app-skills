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

## 3. Performance & Bundle Size (web)
- Lighthouse CI (`npx --yes @lhci/cli@0.18.0 autorun` with `.lighthouserc.json`) against the thresholds in `docs/SPEC.md` `NFR-*`.
- Bundle size check (framework build output or `size-limit`) against `NFR-*` budget.

## 4. Dependency Audit (all archetypes)
- Node: `npm audit --audit-level=high` / `pnpm audit --audit-level=high`
- Python: `pip-audit` | Go: `govulncheck ./...` | Rust: `cargo audit`
Gate: **0 high/critical** unmitigated vulnerabilities (document justified exceptions in `.agents/decisions.md`).
