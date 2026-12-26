# Testing Code Standard

Reusable RFC-2119 rules for unit, integration, contract, factory, and E2E suites across web, mobile, and backend stacks. File-size caps live in [code-standard-template.md](code-standard-template.md#4-global-rules-all-files).

## Contents

- [1. Test Strategy & Placement Matrix](#1-test-strategy--placement-matrix)
- [2. Unit Tests](#2-unit-tests)
- [3. Integration Tests](#3-integration-tests)
- [4. Contract Tests](#4-contract-tests)
- [5. Factories & Fixtures](#5-factories--fixtures)
- [6. End-to-End (E2E) Tests](#6-end-to-end-e2e-tests)
- [7. Naming & Independence](#7-naming--independence)

---

## 1. Test Strategy & Placement Matrix

| Tier | Placement | Speed | Dependencies | Minimum Proof |
| --- | --- | --- | --- | --- |
| **Unit** | Co-located (`*.test.*`) next to source | Fast (ms) | Mock external I/O only | Pure utils, schemas, domain invariants, authz branches, interactive UI |
| **Integration** | `tests/integration/` (or module test dir) | Medium (s) | **Real DB/adapter** via container or local service | Migrations, tenant denial, transactions, concurrency, DTO round-trip |
| **Contract** | `tests/contract/` | Fast–Med | Same suite vs mock **and** real adapter | Mock-to-real parity on ports, repos, external SDK wrappers |
| **E2E** | `tests/e2e/` (or platform test dir) | Slow (s–min) | Running app + seeded DB | Critical user journeys, auth flows, error recovery |

## 2. Unit Tests

- Co-locate unit tests alongside the file under test (`order.service.test.ts`, `test_order_service.py`, `order_service_test.go`). `[enforced]`
- Structure every test clearly using **Arrange -> Act -> Assert (AAA)** with a single clear behavior per test case. `[review]`
- Control nondeterminism explicitly: inject **fake timers / fixed clocks** and seeded RNGs; never depend on wall-clock sleeps. `[enforced]`
- Mock external I/O (HTTP, queues, clocks, repos) only in unit tests; do **not** mock pure helpers or validation schemas. `[review]`
- MUST NOT commit large opaque snapshot tests (`toMatchSnapshot()` on full pages/trees); assert meaningful behavior, accessible roles, and contracts. `[review]`

```ts
// AAA unit test covering a domain invariant
it('rejects cancelling a paid order', async () => {
  // Arrange
  const repo = createInMemoryOrderRepo([makeOrder({ id: 'o1', tenantId: 't1', status: 'paid' })]);
  const actor = makeActor({ id: 'u1', tenantId: 't1' });

  // Act
  const result = await cancelOrder(actor, 'o1', repo);

  // Assert
  expect(result).toEqual({
    ok: false,
    error: { code: 'CONFLICT', message: 'Only pending orders can be cancelled' },
  });
});
```

## 3. Integration Tests

- Run persistence tests against a **real database/adapter** (container or local service) — MUST NOT mock the DB client/ORM and call it an integration test. `[enforced]`
- Isolate every test via **transaction rollback, table truncate, or fresh schema** so tests never leak state. `[enforced]`
- Always verify:
  - Migrations apply cleanly on **both** an empty DB and a populated prior-schema fixture. `[enforced]`
  - **Cross-tenant / unauthorized access denial** returns no data / `FORBIDDEN` / `NOT_FOUND`. `[enforced]`
  - **Transactions, rollback, retry, and concurrency races** leave data consistent. `[review]`
  - **DTO round-trip** preserves types (UTC timestamps, minor-unit money) and strips private fields. `[review]`

## 4. Contract Tests

- Whenever code crosses a **Mock -> Real** seam (repository interface, payment/email/AI adapter, native bridge), write **one shared contract suite** and execute it against both the fake/in-memory adapter and the real adapter (in integration/CI). `[review]`
- Contract assertions cover happy path, not-found/empty, conflict/duplicate, invalid input, timeout/error mapping, and tenant isolation. `[review]`

## 5. Factories & Fixtures

- Place shared builders in `tests/factories/` (one builder per core entity). `[enforced]`
- Provide **deterministic valid defaults** with targeted overrides (`makeOrder({ status: 'paid' })`). `[review]`
- MUST NOT store real customer PII, production dumps, or real API keys inside fixtures or factories. `[enforced]`

```ts
// Deterministic, overrideable factory (zero real PII)
let seq = 0;
export function makeOrder(overrides: Partial<Order> = {}): Order {
  const n = ++seq;
  return {
    id: `01900000-0000-7000-8000-${String(n).padStart(12, '0')}`,
    tenantId: 'tenant-test-1',
    ownerId: 'user-test-1',
    status: 'pending',
    totalMinor: 15000,
    currency: 'USD',
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    ...overrides,
  };
}
```

## 6. End-to-End (E2E) Tests

- Organize specs by feature/journey (not one giant file). Use **Page Objects / Screen Objects** to encapsulate locators and repeated interactions. `[review]`
- Query elements by **accessible role, label, or visible text** first; use `data-testid` / test tags only as a fallback when no semantic locator exists. `[enforced]`
- **MUST NOT use arbitrary sleeps** (`waitForTimeout`, `sleep(2000)`). Wait on deterministic UI states, network responses, or explicit assertions. `[enforced]`
- Seed test preconditions via **API/DB factories**, not slow repeated UI click-throughs. `[review]`
- Isolate auth setup once and reuse authenticated storage/session state across specs where safe. `[review]`
- Capture failure artifacts (screenshot, video, trace/log) under a **git-ignored artifact directory** (e.g., `test-results/`). `[enforced]`
- **Mobile E2E note:** apply the same Page/Screen Object, zero-sleep, factory-seeding, and isolated-auth rules using Maestro, Detox, or Flutter `integration_test`.

## 7. Naming & Independence

- Name tests descriptively by **behavior and condition** (`rejects cancelling a paid order`), never `works correctly` or `test1`. `[review]`
- One feature/unit per test file (cap in [code-standard-template.md](code-standard-template.md#4-global-rules-all-files)). `[enforced]`
- Tests MUST be **order-independent** and safe to run in parallel or individually with zero shared mutable state between files. `[enforced]`
- Quarantine flaky tests immediately with an owning issue and fix the root cause; do NOT mask flakiness with blind retries. `[review]`
