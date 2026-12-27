# Advanced Testing Patterns *(as scoped)*

Use pinned devDeps or installed CLIs (no unpinned network installs in CI).

## 1. Visual Regression (Playwright)
```ts
import { test, expect } from '@playwright/test';

test('dashboard visual baseline', async ({ page }) => {
  await page.goto('/dashboard');
  await page.waitForLoadState('networkidle');
  await expect(page).toHaveScreenshot('dashboard-desktop.png', {
    animations: 'disabled',
    mask: [page.locator('[data-testid="live-timestamp"]')],
    maxDiffPixelRatio: 0.01,
  });
});
```
Lock viewport/theme/locale/TZ/fixtures; commit baselines; never blind `--update-snapshots`; run inside matching CI OS/browser image.

## 2. API & Contract Testing
- Single OpenAPI 3.1 / JSON Schema / typed RPC owner; CI `git diff --exit-code` after regen.
- Check happy paths + error envelopes (`400/401/403/404/409/422/429`), cursors, nullables.
- Run one shared suite against mock **and** real adapters (`M1` -> `M2+`); keep prior-version payload fixtures for backward compat.

## 3. Load & Stress (`k6`, staging/ephemeral only)
```js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [{ duration: '30s', target: 10 }, { duration: '1m', target: 50 }, { duration: '30s', target: 0 }],
  thresholds: { http_req_duration: ['p(95)<500', 'p(99)<1200'], http_req_failed: ['rate<0.01'] },
};
export default function () {
  check(http.get(`${__ENV.BASE_URL}/api/v1/healthz`), { 'status 200': (r) => r.status === 200 });
  sleep(0.5);
}
```
Measure `p95`/`p99`, error rate, DB pool saturation, queue lag, memory; disable real side effects; match `NFR-*` thresholds.

## 4. Property-Based / Fuzz (`fast-check`)
```ts
import fc from 'fast-check';
import { expect, test } from 'vitest';

test('cursor round-trips', () => {
  fc.assert(fc.property(fc.string(), fc.integer({ min: 0 }), (id, offset) => {
    expect(decodeCursor(encodeCursor({ id, offset }))).toEqual({ id, offset });
  }));
});
```
Test round-trips, idempotency, monotonicity, conservation (money totals), no uncaught throws; save failing `seed`/counterexample as a regression unit test.
