# Web E2E Protocol (Playwright Test Files)

**Rule:** `playwright-cli` is for exploration only. Every Exit Gate E2E check MUST live as a committed test file in `tests/e2e/*.spec.ts` and run in CI.

## Minimum Coverage per Milestone
1. Target `FLW-*` journeys from `docs/FLOWS.md` (including empty, filtered-empty, loading, validation error, and reload persistence on `M2+`).
2. Each unique complex control opened at least once (Select, Combobox, DatePicker, Dialog, Drawer): verify `aria-expanded`, keyboard selection, and that the overlay is not clipped by the viewport.
3. Zero console errors and zero unexpected 4xx/5xx network responses.
4. Web control check: zero raw `<select>` or `<input type="date">` elements unless documented in an `ADR-*`.
5. Accessibility scan on key screens via `@axe-core/playwright` (see [nfr-gates.md](nfr-gates.md)). For visual regression baselines, contract tests, load checks, or property-based tests, see [advanced-testing.md](advanced-testing.md).

## Visual Parity Screenshots
Save screenshots to `tests/e2e/screenshots/<SCR>-<viewport>-<theme>.png` at `1440x900` (desktop) and `390x844` (mobile), light and dark if scoped. Follow the [visual QA protocol](execution-protocols.md#3-visual-qa-rule) for paired PNGs and linked prototype behavior.

## Running
- Start the app via Playwright `webServer` config (preferred) so CI runs identically.
- Run with quiet flags (`npx playwright test --reporter=list`); temp-log long output and read the tail on failure.
