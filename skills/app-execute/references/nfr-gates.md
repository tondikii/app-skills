# NFR, Accessibility & Security Gates

Run the checks that match the project archetype at the Milestone Exit Gate (and in CI where noted).

## 1. Accessibility — axe (`@axe-core/playwright`, web)
```ts
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('home has no serious/critical a11y violations', async ({ page }) => {
  await page.goto('/');
  const results = await new AxeBuilder({ page }).analyze();
  const bad = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(bad).toEqual([]);
});
```
Gate: **0 `serious` or `critical` violations** on each hero screen.

## 2. Anti-Slop Visual Check — Impeccable (UI)
```
npx --yes impeccable@4.13.20 detect src/
```
Gate: **0 high findings** (`detect` only, never `install`). If unavailable, walk the 10-point quality bar manually.

## 3. Performance & Bundle Size (web)
- Lighthouse CI (`npx --yes @lhci/cli@0.18.0 autorun` with `.lighthouserc.json`) against the thresholds in `docs/SPEC.md` `NFR-*`.
- Bundle size check (framework build output or `size-limit`) against `NFR-*` budget.

## 4. Dependency Audit (all archetypes)
- Node: `npm audit --audit-level=high` / `pnpm audit --audit-level=high`
- Python: `pip-audit` | Go: `govulncheck ./...` | Rust: `cargo audit`
Gate: **0 high/critical** unmitigated vulnerabilities (document justified exceptions in `.agents/decisions.md`).
