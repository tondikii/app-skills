# Advanced Testing Patterns *(as scoped)*

Apply the patterns below when `docs/SPEC.md` `NFR-*`, risk level, or milestone scope warrants verification beyond standard unit, integration, and E2E suites. Use project-pinned devDependencies or installed CLI binaries (avoid unpinned network installs in CI).

## 1. Visual Regression Baseline Diffing (Web UI)

Use Playwright's built-in snapshot assertions for stable, high-value screens and component states after layout stabilizes:

```ts
import { test, expect } from '@playwright/test';

test('dashboard matches approved visual baseline', async ({ page }) => {
  await page.goto('/dashboard');
  await page.waitForLoadState('networkidle');
  await expect(page).toHaveScreenshot('dashboard-desktop.png', {
    animations: 'disabled',
    mask: [page.locator('[data-testid="live-timestamp"]')],
    maxDiffPixelRatio: 0.01,
  });
});
```

- **Determinism:** Lock viewport, theme, locale, timezone, and seeded fixtures; disable CSS animations and mask dynamic clocks/avatars/charts.
- **Baseline discipline:** Commit baselines in the repo. Never run `--update-snapshots` blindly to silence a failing diff—inspect every changed image and update only when the UI change is intentional.
- **Environment parity:** Run snapshot comparisons in the same OS/browser/font environment as CI (e.g., Playwright Docker container or Linux runner) to avoid cross-platform font-rendering churn.

## 2. API & Contract Testing

Prevent client/server or microservice drift without brittle end-to-end mocks:

- **Schema single source of truth:** Generate or validate OpenAPI 3.1 / JSON Schema / typed RPC schemas from one owner. In CI, assert generated artifacts match source (`git diff --exit-code` after regeneration).
- **Boundary assertions:** Verify both **happy paths** and **error envelopes** (`400`, `401`, `403`, `404`, `409`, `422`, `429`) against the schema, including pagination cursors and nullable fields.
- **Mock→Real parity (`M1` → `M2+`):** Run the same contract test suite against the mock repository/server adapter and the real implementation so swapping adapters requires zero UI changes.
- **Backward compatibility:** When versioning APIs or events, keep prior-version payload fixtures and verify existing consumers still parse them.

## 3. Load & Stress Testing (`k6`, Backend / API)

Run targeted load scripts against a **staging or ephemeral** environment with representative data volume—never against unapproved production traffic:

```js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 10 },
    { duration: '1m', target: 50 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<500', 'p(99)<1200'],
    http_req_failed: ['rate<0.01'],
  },
};

export default function () {
  const res = http.get(`${__ENV.BASE_URL}/api/v1/healthz`);
  check(res, { 'status is 200': (r) => r.status === 200 });
  sleep(0.5);
}
```

- **What to measure:** `p95`/`p99` latency, error rate, DB connection-pool saturation, queue lag, and memory growth across soak runs.
- **Safety:** Reset/isolate seeded test accounts, disable real external side effects (emails/payments), and align thresholds with `NFR-*` targets in `docs/SPEC.md`.

## 4. Property-Based & Fuzz Testing (`fast-check`, Pure Logic)

Use property-based tests where example-based cases miss edge inputs (parsers, pricing/proration math, date/timezone helpers, permission evaluators, pagination cursors, and serialization round-trips):

```ts
import fc from 'fast-check';
import { expect, test } from 'vitest';

test('parse/format cursor round-trips without data loss', () => {
  fc.assert(
    fc.property(fc.string(), fc.integer({ min: 0 }), (id, offset) => {
      const encoded = encodeCursor({ id, offset });
      expect(decodeCursor(encoded)).toEqual({ id, offset });
    }),
  );
});
```

- **Key invariants to test:** round-trip (`decode(encode(x)) === x`), idempotency (`f(f(x)) === f(x)`), monotonicity/ordering, commutativity/conservation (money totals match sum of line items), and no uncaught throws on arbitrary strings/boundary numbers.
- **Reproducibility:** Log and save the failing `seed` and minimal counterexample when a property fails, then add a deterministic regression case to the standard unit suite.
