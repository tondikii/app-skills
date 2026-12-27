# Web E2E Protocol (Playwright)

`playwright-cli` is exploration-only. Every Exit Gate E2E check MUST be a committed file in `tests/e2e/*.spec.ts` wired into CI.

## Minimum Coverage
1. Target `FLW-*` journeys (empty, filtered-empty, loading, validation error, reload persistence on `M2+`).
2. Open each unique complex control (Select, Combobox, DatePicker, Dialog, Drawer): verify `aria-expanded`, keyboard selection, unclipped overlay.
3. Zero console errors / unexpected 4xx–5xx; zero raw `<select>` or `<input type="date">` without `ADR-*`.
4. `@axe-core/playwright` scan ([nfr-gates.md](nfr-gates.md)). VRT/contract/`k6`/`fast-check`: [advanced-testing.md](advanced-testing.md).

## Screenshots & Running
- Save `tests/e2e/screenshots/<SCR>-<viewport>-<theme>.png` (`1440x900` desktop, `390x844` mobile; light/dark if scoped). Visual QA: [exit-gate-report.md](exit-gate-report.md#visual-qa-rule).
- Prefer Playwright `webServer` config; run quiet (`npx playwright test --reporter=list`), temp-log long output, read tail on failure.
