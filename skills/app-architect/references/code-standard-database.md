# Database & Persistence Code Standard

RFC-2119 rules for relational SQL (PostgreSQL, MySQL, SQLite) plus document/NoSQL and device SQLite notes. File caps: [code-standard-template.md](code-standard-template.md#4-global-rules-all-files).

## 1. Schema Layout
- Separate **DB client init** (pool, env) from **table/entity schemas** so schema imports never open sockets or read env. One table/entity per file. `[enforced]`
- Share column helpers (IDs, timestamps, tenant); centralize ORM relations in one file to avoid circular imports; never hand-edit generated auth/framework schemas. `[review]`/`[enforced]`

## 2. Naming Conventions
- Tables: plural `snake_case`; DB columns: `snake_case`; code props: language-idiomatic mapped via ORM casing (verify Wave 0). `[enforced]`/`[review]`
- Deterministic constraint/index prefixes: `pk_<table>`, `fk_<table>_<col>`, `idx_<table>_<cols>`, `uq_<table>_<cols>`, `chk_<table>_<rule>`. `[enforced]`

## 3. Primary Keys & IDs
- Default **UUID v7** (time-sortable app-generated ID) across **all tables** incl. auth/identity. Use integer/BIGINT/ULID only with an `ADR-*`. Never expose sequential row counts publicly without reason. `[enforced]`/`[review]`

## 4. Shared Columns & Timestamps
- Mutable tables carry UTC `timestamptz` `created_at` and `updated_at` (refreshed on every write); convert to local TZ only in presentation. `[enforced]`/`[review]`
- Declare hard-delete vs soft-delete (`deleted_at`) per entity; soft-deleted natural keys need **partial unique indexes** (`WHERE deleted_at IS NULL`). Retention/erasure: [security-and-privacy.md](security-and-privacy.md#3-privacy--data-governance-gdpr--uu-pdp). `[review]`

## 5. Foreign Keys, Constraints & Types
- Explicit `onDelete` (`RESTRICT`, `CASCADE`, `SET NULL`) and explicit **index on every FK column** (unless leftmost prefix of composite/unique index). `[enforced]`
- Enforce invariants in DB: `NOT NULL`, `UNIQUE`, `CHECK` (`amount_minor >= 0`), enums/lookup tables. `[enforced]`
- **Money:** integer minor units + ISO 4217 `CHAR(3)` (MUST NOT use `float`/`double`/`real`). Billing: [domain-edge-cases.md](domain-edge-cases.md#3-billing-subscriptions--payments). `[enforced]`
- **JSON/JSONB:** variable metadata only; schema-validate on read/write; never hide filterable/relational fields inside JSON. `[review]`

## 6. Multi-Tenant Scoping
- Multi-tenant tables carry non-null `tenant_id` with a composite index leading with `tenant_id` (e.g., `(tenant_id, created_at DESC)`). `[enforced]`
- Scope every repository query by `tenant_id` **plus** DB Row-Level Security (RLS) when supported. Zero unscoped queries outside audited platform-admin paths. `[review]`/`[enforced]`

## 7. Query Discipline & Transactions
- **Explicit columns only** (zero `SELECT *`) and **parameterized queries exclusively** (no concatenated SQL). `[enforced]`
- Prevent N+1 via joins/batch loaders; bound list queries and prefer keyset/cursor pagination over deep `OFFSET`. `[review]`
- Wrap multi-table writes and read-modify-write invariants in explicit transactions using optimistic version checks or `SELECT ... FOR UPDATE`. `[enforced]`

```ts
export async function markCancelled(tenantId: string, orderId: string) {
  return db.transaction(async (tx) => {
    const [updated] = await tx
      .update(orders)
      .set({ status: 'cancelled', updatedAt: new Date() })
      .where(and(eq(orders.tenantId, tenantId), eq(orders.id, orderId), eq(orders.status, 'pending')))
      .returning({ id: orders.id, status: orders.status, updatedAt: orders.updatedAt });
    if (!updated) return null;
    await tx.insert(orderEvents).values({ id: uuidv7(), tenantId, orderId, type: 'ORDER_CANCELLED' });
    return updated;
  });
}
```

## 8. Migrations
- Commit versioned migration files and apply via CI/deploy. **Never edit applied migrations** (write a forward migration). `push` is allowed **only** on throwaway local dev DBs. `[enforced]`
- Zero-downtime expand/contract & rollback: [security-and-privacy.md](security-and-privacy.md#4-release-safety-zero-downtime-migrations--observability).

## 9. Seeds & Test Fixtures
- Idempotent dev seeds kept separate from prod migrations; never seed fake users, weak defaults, or real PII in prod. Use shared factories: [code-standard-testing.md](code-standard-testing.md#5-factories--fixtures). `[review]`/`[enforced]`

## 10. Document/NoSQL & Device-Local SQLite Notes
- Store `schemaVersion` pragma/field and migrate/upcast cleanly; declare composite indexes for every query shape; add cold-start upgrade tests on populated prior-version DBs. `[enforced]`/`[review]`
- Scope keys/files/rows per account ID and wipe on logout: [code-standard-mobile.md](code-standard-mobile.md#5-offline-local-storage--identity-isolation). `[enforced]`
