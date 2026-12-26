# Database & Persistence Code Standard

Reusable RFC-2119 rules for relational SQL (PostgreSQL, MySQL, SQLite) with notes for document/NoSQL and device-local SQLite. File-size caps live in [code-standard-template.md](code-standard-template.md#4-global-rules-all-files).

## Contents

- [1. Schema Layout](#1-schema-layout)
- [2. Naming Conventions](#2-naming-conventions)
- [3. Primary Keys & IDs](#3-primary-keys--ids)
- [4. Shared Columns & Timestamps](#4-shared-columns--timestamps)
- [5. Foreign Keys, Constraints & Types](#5-foreign-keys-constraints--types)
- [6. Multi-Tenant Scoping](#6-multi-tenant-scoping)
- [7. Query Discipline & Transactions](#7-query-discipline--transactions)
- [8. Migrations](#8-migrations)
- [9. Seeds & Test Fixtures](#9-seeds--test-fixtures)
- [10. Document/NoSQL & Device-Local SQLite Notes](#10-documentnosql--device-local-sqlite-notes)

---

## 1. Schema Layout

- Separate **DB client initialization** (connection pool, env config) from **table/entity schema definitions** so schema imports never open sockets or read env vars. `[enforced]`
- Place **one table/entity per file** (cap in [code-standard-template.md](code-standard-template.md#4-global-rules-all-files)). `[enforced]`
- Extract reusable column helpers (IDs, timestamps, tenant column) into a shared schema helper module. `[review]`
- Centralize ORM relations in one dedicated file (or late-bound declarations) to prevent circular imports between table files. `[enforced]`
- Keep generated auth/framework schema files isolated; do NOT hand-edit generated files — wrap or configure via the generator's options. `[enforced]`

## 2. Naming Conventions

- **Tables:** plural `snake_case` (e.g., `orders`, `order_items`, `user_sessions`). `[enforced]`
- **DB columns:** `snake_case` (e.g., `tenant_id`, `created_at`, `total_minor`). `[enforced]`
- **Code properties:** language-idiomatic (e.g., `camelCase` in TS/JS, `snake_case` in Python) mapped cleanly via ORM casing config — verify this mapping during Wave 0. `[review]`
- **Constraints & indexes:** deterministic prefixes:
  - Primary key: `pk_<table>`
  - Foreign key: `fk_<table>_<column>`
  - Index: `idx_<table>_<columns>`
  - Unique: `uq_<table>_<columns>`
  - Check: `chk_<table>_<rule>` `[enforced]`

## 3. Primary Keys & IDs

- Default to **UUID v7 (or equivalent time-sortable app-generated ID)** across **ALL tables**, including auth/identity tables. This prevents enumeration, simplifies distributed writes/sharding, and keeps B-tree index inserts local. `[enforced]`
- If a project chooses integer/BIGINT identity sequences or ULIDs instead, record the decision in an `ADR-*` and apply it consistently across tables. `[review]`
- Never expose internal sequential row counts in public URLs or API responses without an explicit product reason. `[review]`

## 4. Shared Columns & Timestamps

- Include `created_at` and `updated_at` as **UTC `timestamptz`** (or equivalent timezone-aware UTC timestamp) on every mutable table; ensure `updated_at` refreshes reliably on every write. `[enforced]`
- Store all timestamps in UTC; convert to local time zones only at the presentation layer. `[review]`
- Declare **hard-delete vs soft-delete (`deleted_at`)** explicitly per entity. When soft-deleting, use **partial unique indexes** (`WHERE deleted_at IS NULL`) so recreated natural keys (emails, slugs) do not collide with tombstoned rows. `[review]`
- Document retention and erasure rules for personal data per [security-and-privacy.md](security-and-privacy.md#3-privacy--data-governance-gdpr--uu-pdp).

## 5. Foreign Keys, Constraints & Types

- Declare an **explicit `onDelete` action** (`RESTRICT`, `CASCADE`, `SET NULL`) on every foreign key — never rely on silent database defaults. `[enforced]`
- Create an **explicit index on every foreign key column** (unless already the leftmost prefix of a composite index or unique constraint). `[enforced]`
- Enforce invariants in the database, not just app code: `NOT NULL`, `UNIQUE`, `CHECK` (e.g., `amount_minor >= 0`), and constrained enums or lookup tables for closed state sets. `[enforced]`
- **Money:** store monetary values as **integer minor units** (e.g., cents/sen) paired with an **ISO 4217 currency code** (`CHAR(3)`). MUST NOT use `float`/`double`/`real` for money. For billing lifecycles, see [domain-edge-cases.md](domain-edge-cases.md#3-billing-subscriptions--payments). `[enforced]`
- **JSON / JSONB:** reserve structured JSON columns strictly for genuinely variable metadata/payloads, and validate their shape with an application schema on read and write. Never stuff core filterable/relational fields into JSON blobs. `[review]`

```sql
-- Stack-adaptable relational table (PostgreSQL example)
CREATE TABLE orders (
  id           UUID        NOT NULL,
  tenant_id    UUID        NOT NULL,
  customer_id  UUID        NOT NULL,
  status       TEXT        NOT NULL,
  total_minor  BIGINT      NOT NULL,
  currency     CHAR(3)     NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at   TIMESTAMPTZ NULL,
  CONSTRAINT pk_orders PRIMARY KEY (id),
  CONSTRAINT fk_orders_tenant   FOREIGN KEY (tenant_id)   REFERENCES tenants(id)   ON DELETE RESTRICT,
  CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT,
  CONSTRAINT chk_orders_status  CHECK (status IN ('pending', 'paid', 'cancelled')),
  CONSTRAINT chk_orders_total   CHECK (total_minor >= 0)
);

CREATE INDEX idx_orders_tenant_created ON orders (tenant_id, created_at DESC);
CREATE INDEX idx_orders_customer       ON orders (customer_id);
```

## 6. Multi-Tenant Scoping

- Multi-tenant tables MUST include a non-null `tenant_id` column with a **composite index** leading with `tenant_id` matching primary access patterns (e.g., `(tenant_id, created_at DESC)`). `[enforced]`
- Scope every query in the repository layer by `tenant_id` AND enable database Row-Level Security (RLS) when supported for defense-in-depth. `[review]`
- Zero unscoped queries outside explicitly named, audited platform-admin paths. `[enforced]`

## 7. Query Discipline & Transactions

- Select **explicit columns** only — zero `SELECT *`. `[enforced]`
- Use **parameterized queries** exclusively — never concatenate untrusted input into SQL/filter strings. `[enforced]`
- Prevent **N+1 queries** via joins, `IN`/batch loaders, or single aggregate queries. `[review]`
- Bound all list queries with a limit; prefer **keyset/cursor pagination** over deep `OFFSET` on large tables. `[review]`
- Wrap multi-table writes and read-modify-write invariants (balances, inventory, status transitions) in an **explicit transaction**. Use optimistic version checks or `SELECT ... FOR UPDATE` where concurrent writes can race. `[enforced]`

```ts
// Explicit transaction with conditional status update (prevents race double-cancel)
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

- Commit every generated, versioned migration file to source control; apply migrations automatically through CI/deploy tooling. `[enforced]`
- **Never edit an already-applied migration**; write a new forward migration to alter or fix schema state. `[enforced]`
- Schema `push` commands are allowed **only** for throwaway local dev databases — never staging or production. `[enforced]`
- For zero-downtime expand/contract rollouts and rollback strategy, follow [security-and-privacy.md](security-and-privacy.md#4-release-safety-zero-downtime-migrations--observability).

## 9. Seeds & Test Fixtures

- Keep **development seeds** idempotent (safe to re-run via upsert/conflict handling) and strictly separate from production migrations. `[review]`
- Never seed production with fake users, weak default passwords, or real PII. `[enforced]`
- Use shared test factories (see [code-standard-testing.md](code-standard-testing.md#5-factories--fixtures)) instead of brittle global seed dumps. `[review]`

## 10. Document/NoSQL & Device-Local SQLite Notes

- **Schema versioning:** store a `schemaVersion` field/pragma on documents or local DBs; migrate or upcast cleanly on read/open. `[enforced]`
- **Indexes:** declare explicit composite indexes for every query shape; avoid unindexed collection scans. `[review]`
- **Cold-start upgrade tests:** verify upgrading an existing populated prior-version local DB/document opens cleanly with zero data loss. `[review]`
- **Account isolation:** scope document keys and local SQLite files/rows per account ID and wipe on logout (see [code-standard-mobile.md](code-standard-mobile.md#5-offline-local-storage--identity-isolation)). `[enforced]`
