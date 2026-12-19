# System & Codebase Architecture — <Project Name>

> **Status**: Draft | Approved
> **Upstream Docs**: `docs/PRD.md`, `docs/SPEC.md`
> **Archetype & Repo Shape**: `<archetype>` | `<Single Repo | JS/TS Monorepo | Polyglot Monorepo>`
> **Last Updated**: <YYYY-MM-DD>

---

## 1. System Architecture & Runtime Diagrams

### 1.1 High-Level System Topology

```mermaid
flowchart TB
    User["User (Web / Mobile / Desktop)"]
    Client["Client App (UI + Feature Modules)"]
    Repo["Repository / Service Boundary"]
    Mock["Mock Adapter (Milestone 1)"]
    API["Backend API / Server Layer"]
    DB[("Database (Remote or Local)")]
    Storage[("Media / File Storage")]
    Ext["External Integrations (Adapter)"]

    User --> Client
    Client --> Repo
    Repo -. "M1: Mock Mode" .-> Mock
    Repo -- "M2+: Real Mode" --> API
    API --> DB
    API --> Storage
    API --> Ext
```
*(Adapt strictly to the chosen archetype—remove unused nodes such as `API`, `Storage`, or `Ext` if client-only / local-DB.)*

### 1.2 Application Runtime & Request/Data Lifecycle Flowchart

Technical lifecycle of read/write operations across validation, auth/policy, domain service, repository, persistence, cache invalidation, and structured error handling:

```mermaid
flowchart LR
    Trigger["Action / Request"] --> Validate["Boundary Schema Validation"]
    Validate -- "Invalid" --> ValErr["Typed Validation Error"]
    Validate -- "Valid" --> Auth{"Auth / Policy Guard"}
    Auth -- "Denied" --> AuthErr["401 / 403 Typed Error"]
    Auth -- "Allowed" --> Service["Domain Service / Use Case"]
    Service --> Repo["Repository / Adapter Interface"]
    Repo --> Store[("Mock Store or Real DB / API")]
    Store -- "Success" --> State["State Update / Cache Invalidation"]
    Store -- "Failure" --> ErrHandle["Structured Error & Recovery"]
```

### 1.3 Auth, Offline Sync, Realtime, or Async Job Sequence *(Conditional — omit if N/A)*

Include a Mermaid `sequenceDiagram` whenever the app has authentication/token refresh, offline-first sync & conflict resolution, webhooks, realtime streaming, or background workers.

---

## 2. Technology Stack

| Layer | Choice | Version / Notes | Rationale |
| :--- | :--- | :--- | :--- |
| **Language & Runtime** | ... | Strict mode enabled | ... |
| **Frontend / Mobile / Desktop Framework** | ... *(or N/A)* | ... | ... |
| **Backend Framework / Runtime** | ... *(or N/A)* | ... | ... |
| **UI Primitives & Complex Controls** | ... *(or N/A)* | Accessible headless primitives + vetted date/overlay libs | Guarantees proper selects, date pickers, dialogs—bans raw native controls |
| **Styling System** | ... *(or N/A)* | ... | ... |
| **State & Async Data** | ... | ... | ... |
| **Validation & Shared Contracts** | ... | Single source of truth (Zod/Valibot/Pydantic or OpenAPI/Proto) | Derives runtime validation + static types |
| **Database & ORM / Local Storage** | ... | Remote DB or Local DB (SQLite/IndexedDB/Drift) | ... |
| **Authentication** | ... *(or None)* | ... | ... |
| **Testing & QA Stack** | ... | Unit + Integration + E2E (`playwright-cli` / mobile runner) | ... |
| **Repo & Build Tooling** | ... | Single repo or Monorepo runner | ... |

---

## 3. Database & Persistence Architecture

> Mark `N/A — Stateless Application` ONLY if the app has zero persistence. Applies equally to remote databases (PostgreSQL, MySQL, MongoDB) and local databases (SQLite, Drift, Realm, IndexedDB/Dexie).

### 3.1 Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    ENTITY_A ||--o{ ENTITY_B : "owns"
    ENTITY_A {
        uuid id PK
        string name "NOT NULL"
        string status "NOT NULL"
        timestamp created_at "NOT NULL"
        timestamp updated_at "NOT NULL"
    }
    ENTITY_B {
        uuid id PK
        uuid entity_a_id FK
        string title "NOT NULL"
        timestamp due_date
        timestamp created_at "NOT NULL"
    }
```

### 3.2 Physical Table / Collection Specifications

| Table / Store | Primary Key | Key Columns, Types & Constraints | Indexes | Delete Policy | Traces To |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `<table_a>` | `id (UUIDv7/ULID)` | `name VARCHAR(120) NOT NULL`, `status ENUM(...) NOT NULL` | `idx_<table>_status`, `uq_...` | Soft delete / Cascade | `BR-001` |
| `<table_b>` | `id (UUIDv7/ULID)` | `entity_a_id FK NOT NULL`, ... | `idx_<table>_entity_a_id` | `ON DELETE CASCADE` | `BR-002` |

### 3.3 Query, Transaction & Concurrency Rules
- **Transactions**: All multi-entity writes execute inside an explicit atomic transaction / unit of work.
- **N+1 Prevention**: Fetch related records via joins, batched loaders, or indexed queries—never loop queries inside iteration.
- **Connection / Local Engine Tuning**: Connection pooling rules (remote DB) or WAL mode, foreign keys `ON`, and busy timeout (local SQLite).

### 3.4 Migrations, Versioning & Deterministic Seeding
- **Migration Tool**: e.g., Drizzle Kit / Prisma / Alembic / goose / SQLite `PRAGMA user_version` / IndexedDB versioned upgrades.
- **Upgrade Safety**: Forward-only versioned migrations; local DB upgrades tested against prior versions.
- **Deterministic Seed Data**: Reproducible seed dataset powering Milestone 1 mock mode, local dev, and automated tests.

### 3.5 Swappable Repository / Data Access Contract (Mock → Real)
- Define each domain repository interface (e.g., `<Domain>Repository`) with method signatures, inputs, outputs, and typed errors.
- **Milestone 1 (`Mock` Adapter)**: Deterministic seeded mock repository implementing the exact interface and schema validation, toggled via config/DI.
- **Milestone 2+ (`Real` Adapter)**: Persistent DB or API-backed repository replacing the mock adapter with zero feature-UI rewrite.

---

## 4. API, Realtime & Background Jobs *(Mark `N/A` if `has_backend: false`)*

- **Protocol & Versioning**: e.g., REST (`/api/v1/...`) / tRPC / GraphQL.
- **Standard Response & Error Envelope**:
  ```json
  { "error": { "code": "VALIDATION_ERROR", "message": "Human-readable summary", "details": [], "requestId": "req_..." } }
  ```
- **Pagination, Filtering & Sorting**: Cursor or offset contract + allowlisted sort columns.
- **Auth Transport & Protection**: HttpOnly cookies or Bearer JWT + refresh rotation; CORS, CSRF, rate limiting, and idempotency keys for mutating endpoints.
- **Realtime / Async Jobs** *(omit if unused)*: SSE/WebSockets or job queue with retry/backoff and idempotency.

| Endpoint / Procedure | Method | Auth | Request Schema | Response Schema | Traces To |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/api/v1/<resource>` | `GET` | Required | `ListQuerySchema` | `Paginated<Resource>` | `FR-001` |
| `/api/v1/<resource>` | `POST` | Required | `CreateResourceSchema` | `Resource` | `FR-002` |

---

## 5. External Integrations & File/Media Storage *(Mark `N/A` if self-contained)*

- **Integration Adapter Pattern**: Every third-party service (payments, email, OAuth, AI APIs, push) sits behind a typed adapter interface with a Mock adapter for Milestone 1/tests, explicit timeouts, bounded retries, and webhook signature verification.
- **File / Media Storage**: Object storage (S3/R2/Supabase Storage + presigned URLs) vs. local app documents directory; strict MIME allowlist, max file size, and orphan-file cleanup policy.

---

## 6. Canonical Modular Folder Structure *(Stack-Adapted)*

> Tailored strictly to this project's chosen tech stack, repo shape, and framework idioms (derived from `references/folder-patterns.md`). Every subagent MUST follow this tree—no ad-hoc folders or flat dumping grounds.

```text
<Insert exact stack-adapted folder tree including root tests/e2e, docs/, .agents/, and configs>
```

### Framework-Specific Structural Guardrails
- Call out stack-specific traps (e.g., keeping `app/` route directories thin in Next.js / Expo Router, enforcing `server-only` or `$lib/server` boundaries, or isolating Electron/Tauri IPC bridges).

---

## 7. Dependency & Import Boundary Rules

Keep only the boundary rules active for this project's repo shape (FE/Mobile, Backend, Desktop, and/or Monorepo):

1. **Frontend / Mobile**: `routes/screens` → `features/*` → `components/shared` → `components/ui` → `lib` / `schemas` / `config`.
   - No cross-feature internal imports (`features/a/*` cannot import `features/b/components/*`).
   - `components/ui/` primitives MUST stay domain-agnostic (zero imports from `features/` or `repositories/`).
2. **Backend** *(if `has_backend: true`)*: `routes/handlers` → `services/use-cases` → `repositories` → `db/external`.
   - HTTP/transport objects (`req`, `res`, headers, status codes) MUST NOT leak into services or repositories.
   - Repositories own persistence queries only—no cross-domain business orchestration inside repositories.
3. **Desktop IPC** *(if Desktop)*: Renderer UI communicates with Main/Rust core strictly via typed IPC commands/preload bridge; zero direct Node/FS access from renderer.
4. **Monorepo** *(if Monorepo)*: `apps/*` → `packages/*` (or generated `contracts/*`) only; never `packages/*` → `apps/*` or `apps/a` → `apps/b`.
5. **Zero Circular Dependencies**: Strictly prohibited across all modules and packages.

---

## 8. DRY / Reusability & Codebase Engineering Standards

### 8.1 Reusability Policy
- **Inspect & Reuse Before Write**: Before creating any component, hook, utility, query helper, or schema, inspect the shared layers first.
- **Rule of Two**: Promote any component, hook, formatter, query helper, or validator into the shared layer as soon as it is used (or planned in `DESIGN.md`/`FLOWS.md`) in 2+ modules—avoiding premature over-abstraction for true one-offs.
- **Single Source of Truth**: Validation schemas (or OpenAPI/Proto contracts in polyglot repos) derive both runtime validation and static types.

### 8.2 UI Primitive & Complex Control Discipline *(if `has_ui: true`)*
- All complex controls (`Select`, `MultiSelect`, `Combobox`, `DatePicker`, `DateRangePicker`, `Dialog`, `Drawer/Sheet`, `Popover`, `DropdownMenu`, `Toast`) MUST use the locked `components/ui/` primitives built on the chosen accessible library.
- **Banned Anti-Patterns**: Raw unstyled `<select>`, raw `<input type="date">`, browser `alert()`/`confirm()`/`prompt()`, or non-portaled dropdowns that clip inside `overflow: hidden` containers.

### 8.3 Cross-Cutting Technical Conventions

| Concern | Locked Convention |
| :--- | :--- |
| **Entity IDs** | e.g., `UUIDv7` / `ULID` generated via shared `lib/id` helper |
| **Timestamps & Timezones** | Store UTC ISO-8601 (or UTC epoch ms); format to user locale/timezone exclusively in presentation layer |
| **Money / Precision** | Integer minor units (cents) or fixed `Decimal`—never binary floating-point for currency |
| **Null vs. Undefined** | e.g., `null` for explicit empty persisted fields, `undefined` for omitted optional inputs |
| **Localization / Formatting** | Shared date/number/currency formatters in `lib/format` (never inline `toLocaleDateString` everywhere) |

### 8.4 Naming, Typing, State & Error Handling
- **Naming**: Stack-idiomatic casing for files, components, functions/hooks, types, DB tables/columns, and constants.
- **Strict Typing**: Strict compiler/typechecker mode enabled; escape hatches (`any`, unchecked casts) forbidden without justification.
- **State Separation**: Separate async/persisted data state, ephemeral UI state, and URL/navigation state cleanly.
- **Error Handling**: Typed domain errors & centralized error boundaries/middleware; zero silent `catch {}`; actionable user recovery messages.
- **Module Cohesion**: Prefer small, single-responsibility units over monolithic 500+ line files.

---

## 9. Environment, Local Dev & Build/Deployment Constraints

- **Validated Env Schema**: Startup-validated config failing fast on missing/invalid values; `.env.example` kept in sync.
- **Secret Isolation**: Client-exposed variables explicitly prefixed; secrets strictly server-side / OS keychain.
- **Local Dev Bootstrap**: One-command setup (e.g., `docker compose up -d`, migrate, seed, dev server).
- **Build, Runtime & Distribution Constraints**: Explicit target constraints affecting code legality (e.g., Node vs. Edge runtime, SSR vs. static export, mobile permissions/EAS build, desktop code signing, CI/CD release gates).

| Variable | Scope (`client` / `server`) | Required | Description / Example |
| :--- | :--- | :--- | :--- |
| `<VAR_NAME>` | `server` | Yes | ... |

---

## 10. Security, Caching, Offline/Sync & Observability

- **Security (`NFR-*`)**: Boundary validation, output encoding, parameterized queries (zero string-concatenated SQL), resource-level authorization, secret hygiene, local storage protection.
- **Caching & Offline/Sync**: Cache key taxonomy & invalidation rules, optimistic updates + rollback, offline queue & conflict resolution (if applicable).
- **Observability & Diagnostics**: Structured logger (zero stray `console.log`/`print`), correlation/request IDs, error reporting hooks, and healthcheck endpoint (`/health` if backend).

---

## 11. Testing Pyramid & Automated Quality Tooling

### 11.1 Testing Architecture
- **Unit Tests**: Pure domain logic (`BR-*`), schemas, formatters, and isolated hooks/services.
- **Integration Tests**: Repository + real/in-memory DB migrations, API contracts (if backend), and adapter tests.
- **E2E & Visual QA**: Critical journeys (`FLW-*`) and interactive open-control verification (`playwright-cli` / Maestro / Flutter integration).
- **Test Isolation**: Isolated test DB/storage per suite with deterministic fixtures—zero shared mutable state.

### 11.2 Mechanical Quality Gates (Configured in Milestone 1 Wave 0)

| Check | Tool | Command |
| :--- | :--- | :--- |
| **Typecheck** | ... | `<command>` |
| **Lint & Import Boundaries** | ... | `<command>` |
| **Format Check** | ... | `<command>` |
| **Unit Tests** | ... | `<command>` |
| **Integration Tests** | ... | `<command>` |
| **E2E / Browser QA** | ... | `<command>` |
| **Production Build** | ... | `<command>` |

---

## 12. Architecture Decision Records (`ADR-*`)

### `ADR-001`: <Decision Title>
- **Context**: Why this decision was needed.
- **Decision**: What was chosen.
- **Alternatives Considered**: What was rejected and why.
- **Consequences**: Trade-offs and operational impact accepted.
