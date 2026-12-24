# Architecture — <Project Name>

> **Status**: Draft | Approved | **Source**: `PRD.md`, `SPEC.md` | **Updated**: <YYYY-MM-DD>
> **Profile**: `<archetype>` | `<Single | JS/TS Monorepo | Polyglot Monorepo>`

## 1. Topology & Lifecycle

```mermaid
flowchart TB
    User["User"] --> Client["Client App"] --> Repo["Repository Boundary"]
    Repo -. "M1" .-> Mock["Mock Adapter"]
    Repo -- "M2+" .-> API["Backend API"] --> DB[("Database")]
    API --> Storage[("Storage")]
    API --> Ext["External API"]
```
*(Prune unused nodes. Add a `flowchart LR` request/validation/auth/error lifecycle and conditional `sequenceDiagram` for auth refresh, offline sync, webhooks, realtime, or jobs.)*

## 2. Tech Stack

| Layer | Choice | Notes / Rationale |
| :--- | :--- | :--- |
| Runtime / Language | ... | Strict mode |
| Client / Mobile / Desktop | ... *(or N/A)* | ... |
| Backend | ... *(or N/A)* | ... |
| UI Primitives | ... *(or N/A)* | Accessible primitives + vetted date/overlay libs |
| Styling / State / Validation | ... | Single-source schemas |
| DB / Storage | ... *(or N/A)* | Remote or local |
| Auth / Testing / Build | ... | Unit + Integration + E2E |

## 3. Persistence *(or `N/A — Stateless`)*

```mermaid
erDiagram
    ENTITY_A ||--o{ ENTITY_B : "owns"
    ENTITY_A { uuid id PK string name string status timestamp created_at }
    ENTITY_B { uuid id PK uuid entity_a_id FK string title }
```

| Table / Store | PK | Key Columns & Constraints | Indexes | Delete | Traces |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `<table_a>` | `id` | `name VARCHAR(120) NOT NULL` | `idx_...` | Soft/Cascade | `BR-001` |

- **Concurrency & Migrations**: Explicit transactions for multi-entity writes; zero N+1 loops; pooling (remote) or WAL + `foreign_keys=ON` + busy timeout (SQLite); forward-only versioned migrations (`onUpgrade` on local DB) + deterministic seed dataset.
- **Mock→Real Seam**: Typed `<Domain>Repository` interfaces shared by M1 Mock and M2+ Real adapters (identical schemas/errors; zero UI rewrite on swap).

## 4. API, Realtime & Jobs *(or `N/A` if `!has_backend`)*
- **Envelope & Controls**: REST/tRPC/GraphQL; error `{ "error": { "code", "message", "details", "requestId" } }`; pagination, allowlisted sort, auth transport, CORS/CSRF, rate limits, idempotency keys.

| Endpoint / Procedure | Method | Auth | Request | Response | Traces |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/api/v1/<resource>` | `GET` | Req | `ListQuerySchema` | `Paginated<Resource>` | `FR-001` |

## 5. External Integrations & Media *(or `N/A`)*
- Wrap SDKs behind typed adapters + M1 mocks (timeouts, retries, webhook signature checks). Presigned/local media with MIME allowlist, size cap, orphan cleanup.

## 6. Folder Structure *(Insert ONLY the matching pattern)*
```text
<stack-adapted tree from folder-patterns.md>
```
- **Framework Traps**: e.g., thin `app/` routes (Next.js/Expo), `server-only` boundaries, typed Desktop IPC bridge.

## 7. Import Boundaries *(Keep active layers only)*
1. **UI**: `routes` → `features/*` → `components/shared` → `components/ui` → `lib`/`schemas`/`config` (no cross-feature internal imports; `components/ui/` domain-agnostic).
2. **Backend**: `routes` → `services` → `repositories` → `db`/`external` (keep HTTP `req`/`res` in transport).
3. **Desktop**: Renderer → typed preload/IPC bridge only.
4. **Monorepo**: `apps/*` → `packages/*` (or generated `contracts/*`) only. Zero circular deps.

## 8. DRY & Cross-Cutting Standards
- **DRY**: Inspect before write; **Rule of Two**; single-source schemas (or OpenAPI/Proto codegen).
- **Controls** *(if UI)*: Use locked `components/ui/` primitives. **Web ban**: raw `<select>`, `<input type="date">`, `alert()`/`confirm()`, clipped non-portaled menus (use accessible primitives). **Mobile**: native pickers/controls are allowed when an `ADR-*` states the reason; still ban `alert()`-style blocking dialogs for app flows.
- **Conventions**: IDs `<UUIDv7/ULID>` | Time: UTC ISO-8601 stored, localized display | Money: minor units/`Decimal` | Nullability: `null` persisted, `undefined` omitted | Strict types (no unchecked `any`), separated async/UI/URL state, typed errors, no silent `catch {}`, structured logs (no stray `console.log`/`print`).

## 9. Env, Local Dev & Deployment
- Startup-validated env schema; `.env.example` synced; strict client vs. server secret prefixes; one-command local bootstrap; target runtime/release constraints.

| Variable | Scope (`client`/`server`) | Req | Purpose |
| :--- | :--- | :--- | :--- |
| `<VAR>` | `server` | Yes | ... |

## 10. Security, Caching, Sync & Observability
- Boundary validation, parameterized queries, resource-level authz, output encoding, local storage protection.
- Cache keys/invalidation, optimistic rollback, offline conflict policy (if scoped).
- Structured logs, request IDs, error reporting, `/health` (if backend).

## 11. Testing & Wave 0 Quality Gates
- Unit (`BR-*`/schemas) + Integration (isolated DB/API) + E2E (`FLW-*` + open controls); zero shared mutable test state.

| Check | Tool | Command |
| :--- | :--- | :--- |
| Typecheck | ... | `<cmd>` |
| Lint & Boundaries | ... | `<cmd>` |
| Format | ... | `<cmd>` |
| Unit / Integration | ... | `<cmd>` |
| E2E | ... | `<cmd>` |
| Build | ... | `<cmd>` |
| **CI** | GitHub Actions (see app-plan `ci-templates.md`) | `.github/workflows/ci.yml` runs typecheck, lint, test, build on every push/PR; Wave 0 must create it |
| Dependency audit | `npm/pnpm audit` or ecosystem equivalent | `<cmd>` |

## 12. ADRs (`ADR-*`)

### `ADR-001`: <Title>
- **Context**: ... | **Decision**: ... | **Rejected**: ... | **Consequences**: ...
