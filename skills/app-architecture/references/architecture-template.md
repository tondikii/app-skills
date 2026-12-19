# System & Codebase Architecture — <Project Name>

> **Status**: Draft | Approved | **Upstream**: `docs/PRD.md`, `docs/SPEC.md`
> **Archetype & Repo**: `<archetype>` | `<Single Repo | JS/TS Monorepo | Polyglot Monorepo>` | **Updated**: <YYYY-MM-DD>

## 1. System Topology & Runtime Diagrams

### 1.1 High-Level System Topology
*(Remove unused nodes like `API`, `Storage`, or `Ext` when inapplicable.)*
```mermaid
flowchart TB
    User["User (Web / Mobile / Desktop)"] --> Client["Client App (UI + Features)"]
    Client --> Repo["Repository / Service Boundary"]
    Repo -. "M1: Mock" .-> Mock["Mock Adapter"]
    Repo -- "M2+: Real" --> API["Backend API / Server"]
    API --> DB[("Database (Remote or Local)")]
    API --> Storage[("Media Storage")]
    API --> Ext["External Integrations (Adapter)"]
```

### 1.2 Runtime & Request/Data Lifecycle
```mermaid
flowchart LR
    Trigger["Action / Request"] --> Validate["Schema Validation"]
    Validate -- "Invalid" --> ValErr["Typed Validation Error"]
    Validate -- "Valid" --> Auth{"Auth / Policy Guard"}
    Auth -- "Denied" --> AuthErr["401 / 403 Error"]
    Auth -- "Allowed" --> Service["Domain Service"]
    Service --> Repo["Repository Interface"]
    Repo --> Store[("Mock or Real DB / API")]
    Store -- "Success" --> State["State / Cache Update"]
    Store -- "Failure" --> ErrHandle["Structured Error & Recovery"]
```

### 1.3 Auth, Sync, Realtime, or Job Sequence *(Omit if N/A)*
Include a Mermaid `sequenceDiagram` for auth refresh, offline-first conflict sync, webhooks, realtime, or async workers.

---

## 2. Technology Stack

| Layer | Choice | Version / Notes | Rationale |
| :--- | :--- | :--- | :--- |
| **Language & Runtime** | ... | Strict mode enabled | ... |
| **Client / Mobile / Desktop** | ... *(or N/A)* | ... | ... |
| **Backend** | ... *(or N/A)* | ... | ... |
| **UI Primitives & Controls** | ... *(or N/A)* | Accessible primitives + vetted date/overlay libs | Guarantees proper controls; bans raw native fallbacks |
| **Styling / State / Validation** | ... | Single-source schemas (Zod/Valibot/Pydantic/OpenAPI) | Runtime validation + static types |
| **Database / Local Storage** | ... *(or N/A)* | Remote or Local DB (SQLite/IndexedDB/Drift) | ... |
| **Auth / Testing / Build** | ... | Unit + Integration + E2E (`playwright-cli` / mobile) | ... |

---

## 3. Database & Persistence *(Mark `N/A — Stateless` if no persistence)*

### 3.1 Entity-Relationship Diagram
```mermaid
erDiagram
    ENTITY_A ||--o{ ENTITY_B : "owns"
    ENTITY_A {
        uuid id PK
        string name "NOT NULL"
        string status "NOT NULL"
        timestamp created_at "NOT NULL"
    }
    ENTITY_B {
        uuid id PK
        uuid entity_a_id FK
        string title "NOT NULL"
    }
```

### 3.2 Physical Schema, Constraints & Indexes

| Table / Store | PK | Columns & Constraints | Indexes | Delete Policy | Traces To |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `<table_a>` | `id` | `name VARCHAR(120) NOT NULL`, `status ENUM NOT NULL` | `idx_...`, `uq_...` | Soft / Cascade | `BR-001` |

### 3.3 Transactions, Migrations, Seeds & Mock→Real Repository Contract
- **Query & Concurrency**: Explicit transactions for multi-entity writes; zero N+1 query loops; connection pooling (remote) or WAL + `foreign_keys=ON` + busy timeout (local SQLite).
- **Migrations & Seeds**: Forward-only versioned migrations (incl. local DB `onUpgrade`); deterministic seed dataset powering M1 mock mode, local dev, and tests.
- **Swappable Repository Boundary**: Typed `<Domain>Repository` interfaces with **M1 Mock adapter** and **M2+ Real DB/API adapter** sharing identical schemas and errors (zero UI rewrite on swap).

---

## 4. API, Realtime & Background Jobs *(Mark `N/A` if `has_backend: false`)*
- **Protocol & Envelope**: REST/tRPC/GraphQL; standard error `{ "error": { "code", "message", "details", "requestId" } }`.
- **Controls**: Cursor/offset pagination, allowlisted sort columns, auth transport (HttpOnly cookie / Bearer), CORS/CSRF, rate limits, idempotency keys. *(Add realtime/jobs retry/idempotency if scoped.)*

| Endpoint / Procedure | Method | Auth | Request Schema | Response Schema | Traces To |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/api/v1/<resource>` | `GET` | Req | `ListQuerySchema` | `Paginated<Resource>` | `FR-001` |

---

## 5. External Integrations & Media Storage *(Mark `N/A` if self-contained)*
- **Vendor Adapters**: Wrap every third-party SDK behind a typed interface + M1 Mock adapter, timeouts, bounded retries, and webhook signature verification.
- **Media Storage**: Object storage (presigned URLs) or local app directory; strict MIME allowlist, max size, orphan cleanup.

---

## 6. Canonical Modular Folder Structure *(Stack-Adapted)*
*(Insert ONLY the exact tree matching this project's stack & repo shape from `references/folder-patterns.md`.)*
```text
<exact stack-adapted folder tree>
```
- **Framework Structural Traps**: e.g., keep `src/app/` strictly thin routes (Next.js/Expo); enforce `server-only` boundaries; isolate Desktop IPC bridges.

---

## 7. Unidirectional Import Boundaries
*(Keep only active layers for this project.)*
1. **Frontend / Mobile**: `routes/screens` → `features/*` → `components/shared` → `components/ui` → `lib` / `schemas` / `config`. Zero cross-feature internal imports; `components/ui/` stays domain-agnostic.
2. **Backend** *(if `has_backend`)*: `routes/handlers` → `services` → `repositories` → `db/external`. Never leak HTTP `req`/`res` into services or repositories.
3. **Desktop IPC** *(if Desktop)*: Renderer talks to Main/Rust strictly via typed preload/IPC bridge.
4. **Monorepo** *(if Monorepo)*: `apps/*` → `packages/*` (or generated `contracts/*`) only; never `packages/*` → `apps/*`.
5. **Zero circular dependencies** across all modules.

---

## 8. DRY & Engineering Standards
- **Reusability**: *Inspect & Reuse Before Write*; **Rule of Two** (promote shared logic/UI on 2nd use); single-source validation schemas (or OpenAPI/Proto codegen).
- **UI Primitive Discipline** *(if `has_ui`)*: All complex controls (`Select`, `Combobox`, `DatePicker`, `Dialog`, `Drawer`, `Popover`, `Table`, `Toast`) use locked `components/ui/` primitives. **Banned**: raw `<select>`, `<input type="date">`, `alert()`/`confirm()`, non-portaled clipped menus.
- **Cross-Cutting Conventions**:
  - **IDs**: `<UUIDv7 / ULID via lib/id>` | **Time**: UTC ISO-8601 stored, localized on display
  - **Money**: Integer minor units / `Decimal` (never float) | **Nullability**: `null` persisted empty, `undefined` omitted input
  - **Typing & Errors**: Strict compiler mode (zero unchecked `any`), separated async/UI/URL state, typed errors, zero silent `catch {}`, structured logger (zero stray `console.log`/`print`), focused cohesive modules.

---

## 9. Environment, Local Dev & Deployment Constraints
- **Env & Secrets**: Startup-validated env schema; `.env.example` synced; strict client vs. server secret prefixing.
- **Local Bootstrap**: One-command dev setup (e.g., `docker compose up -d`, migrate, seed, dev).
- **Runtime / Distribution Constraints**: Node vs. Edge, SSR vs. static, mobile permissions/EAS, desktop signing, CI/CD release gates.

| Variable | Scope (`client` / `server`) | Required | Purpose |
| :--- | :--- | :--- | :--- |
| `<VAR>` | `server` | Yes | ... |

---

## 10. Security, Caching, Offline/Sync & Observability
- **Security (`NFR-*`)**: Boundary validation, parameterized queries, resource-level authz, output encoding, local storage protection.
- **Caching / Sync**: Cache key taxonomy & invalidation, optimistic rollback, offline queue/conflict resolution (if applicable).
- **Observability**: Structured logger, request/correlation IDs, error reporting hooks, `/health` endpoint (if backend).

---

## 11. Testing Pyramid & Wave 0 Mechanical Quality Gates
- **Strategy**: Unit (`BR-*`, schemas, pure utils) + Integration (isolated DB/migrations/API) + E2E (`FLW-*` + open complex controls). Zero shared mutable state across test suites.

| Check | Tool | Command |
| :--- | :--- | :--- |
| **Typecheck** | ... | `<cmd>` |
| **Lint & Import Boundaries** | ... | `<cmd>` |
| **Format Check** | ... | `<cmd>` |
| **Unit / Integration Tests** | ... | `<cmd>` |
| **E2E / Browser QA** | ... | `<cmd>` |
| **Production Build** | ... | `<cmd>` |

---

## 12. Architecture Decision Records (`ADR-*`)

### `ADR-001`: <Decision Title>
- **Context**: ... | **Decision**: ... | **Rejected**: ... | **Consequences**: ...
