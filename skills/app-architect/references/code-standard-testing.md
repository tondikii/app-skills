# Testing Code Standard

RFC-2119 rules for unit, integration, contract, factory, and E2E suites. File caps: [code-standard-template.md](code-standard-template.md#4-global-rules-all-files).

## 1. Placement Matrix

| Tier | Placement | Deps | Minimum Proof |
| --- | --- | --- | --- |
| **Unit** | Co-located (`*.test.*`) | Mock external I/O only | Pure utils, schemas, domain invariants, authz branches, UI |
| **Integration** | `tests/integration/` | **Real DB/adapter** | Migrations, tenant denial, transactions, concurrency, DTO round-trip |
| **Contract** | `tests/contract/` | Same suite vs mock & real | Mock-to-real parity on repos/ports/SDK wrappers |
| **E2E** | `tests/e2e/` | Running app + seeded DB | Critical journeys, auth, error recovery |

## 2. Unit Tests
- Co-locate next to source (`order.service.test.ts`, `test_order_service.py`, `order_service_test.go`); use **Arrange -> Act -> Assert (AAA)**, one behavior per test. `[enforced]`/`[review]`
- Inject **fake timers/clocks** and seeded RNGs (no wall-clock sleeps). `[enforced]`
- Mock external I/O only (not pure helpers/schemas); MUST NOT commit opaque full-tree snapshots (`toMatchSnapshot()`). `[review]`

```ts
it('rejects cancelling a paid order', async () => {
  const repo = createInMemoryOrderRepo([makeOrder({ id: 'o1', tenantId: 't1', status: 'paid' })]);
  const result = await cancelOrder(makeActor({ id: 'u1', tenantId: 't1' }), 'o1', repo);
  expect(result).toEqual({ ok: false, error: { code: 'CONFLICT', message: 'Only pending orders can be cancelled' } });
});
```

## 3. Integration Tests
- Run against a **real DB/adapter** (never mock DB/ORM and call it integration); isolate via transaction rollback, truncate, or fresh schema. `[enforced]`
- Verify: migrations on **empty + populated prior-schema** DB, **cross-tenant/authz denial**, transactions/rollback/concurrency races, and DTO round-trip. `[enforced]`/`[review]`

## 4. Contract Tests
- For every Mock -> Real seam (repo, payment/email/AI adapter, native bridge), run **one shared suite** against both fake and real adapters covering happy path, not-found, conflict, invalid input, timeout/error mapping, and tenant isolation. `[review]`

## 5. Factories & Fixtures
- Shared builders in `tests/factories/` (one per core entity) with deterministic defaults + targeted overrides (`makeOrder({ status: 'paid' })`). `[enforced]`/`[review]`
- MUST NOT store real PII, production dumps, or real API keys. `[enforced]`

## 6. End-to-End (E2E) Tests
- Split specs by journey with Page/Screen Objects. Query by **accessible role/label/text** first (`data-testid` fallback only). `[review]`/`[enforced]`
- **MUST NOT use arbitrary sleeps** (`waitForTimeout`, `sleep(2000)`); wait on deterministic UI/network states. `[enforced]`
- Seed via API/DB factories, reuse isolated auth state, and store failure artifacts in a **git-ignored dir** (`test-results/`). Applies equally to mobile (Maestro/Detox/Flutter `integration_test`). `[review]`/`[enforced]`

## 7. Naming & Independence
- Name by behavior + condition (`rejects cancelling a paid order`), one feature/unit per file, **order-independent** with zero shared mutable state. `[review]`/`[enforced]`
- Quarantine flaky tests with an issue and fix root cause — no blind retries. `[review]`
