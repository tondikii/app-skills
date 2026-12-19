# Stack-Adapted Canonical Folder Architecture Guide

> Reference catalog for `app-architecture`. Use the Decision Matrix first, then adapt **ONLY** the pattern(s) matching the chosen tech stack and repo shape. Never paste unused trees into `docs/ARCHITECTURE.md`.

---

## 1. Decision Matrix — Choosing Repo Shape & Ceremony Level

Select the simplest structure that cleanly satisfies deployment targets, shared contracts, and parallel subagent ownership:

| Project Profile | Recommended Repo Shape | Architectural Ceremony |
| :--- | :--- | :--- |
| **Client-only Web SPA / PWA** (no separate server) | Single Repo — Pattern 2A | Feature-sliced (`features/`, `components/ui/`, `repositories/`) |
| **Fullstack Web on Meta-Framework** (Next.js / Nuxt / SvelteKit / Laravel / Django) | Single Repo — Pattern 2B / 2C / 2D / 3E | Framework-idiomatic modular monolith (strict client/server split) |
| **Single Mobile App** (Local-DB only OR consuming external/existing API) | Single Repo — Pattern 4A / 4B | Feature-sliced + local DB / repository layer |
| **Desktop App** (Tauri / Electron) | Single Repo — Pattern 5A / 5B | Strict Renderer ↔ IPC Bridge ↔ Core/Main split |
| **Dedicated Backend API / CLI / Worker** | Single Repo — Pattern 3A–3E or Pattern 6 | Modular vertical slices (`routes → services → repositories`) |
| **Multiple JS/TS Deployables** (e.g., Web + API + Mobile/Worker sharing TS schemas/UI) | JS/TS Monorepo (`pnpm` + Turborepo) — Pattern 7A | `apps/*` + `packages/*` (`schemas`, `ui`, `db`, `utils`, `config`) |
| **Polyglot Multi-App** (e.g., Next.js/Flutter FE + Python/Go/Rust BE) | Polyglot Monorepo — Pattern 7B | `apps/*` + `contracts/openapi/` (or `proto/`) generating typed clients |

### Ceremony Scaling Rule
- **Small focused app (1–3 core features)**: Keep feature folders lean (flatten single-file subfolders like `hooks/` if a feature only has 1 file), while ALWAYS preserving strict separation of `components/ui/`, `schemas/`, `repositories/`, and `lib/`.
- **Medium/Large app (4+ features or parallel multi-agent build)**: Use full vertical `features/<domain>/` (or `modules/<domain>/`) slices so parallel subagents own completely disjoint directories.

---

## 2. Frontend & Fullstack Meta-Framework Patterns

### 2A. Frontend SPA / Client-Only Web (React + Vite / Vue / Svelte)
```text
<repo-root>/
├── src/
│   ├── app/                  # Router, root layout, providers, global error boundary
│   ├── features/             # Isolated domain vertical slices
│   │   └── <feature>/
│   │       ├── components/   # Feature-specific components
│   │       ├── hooks/        # Feature hooks / composables / stores
│   │       ├── services/     # Feature orchestration calling repositories
│   │       ├── __tests__/    # Colocated unit/component tests
│   │       └── index.ts      # Public barrel export (ONLY cross-module entry)
│   ├── components/
│   │   ├── ui/               # Accessible domain-agnostic primitives (Select, DatePicker, Dialog, ...)
│   │   └── shared/           # Reusable cross-feature composites (EmptyState, DataTableShell, ...)
│   ├── hooks/                # Shared reusable hooks / composables
│   ├── schemas/              # Single-source validation schemas & inferred types
│   ├── repositories/         # Interfaces + mock/ and local-db/ (IndexedDB/Dexie) adapters
│   ├── lib/                  # Pure utilities (formatters, id, cn, typed errors)
│   ├── config/               # Validated env & typed constants
│   └── styles/               # Design tokens (CSS variables), theme, global styles
├── tests/e2e/                # playwright-cli / E2E verification scripts & helpers
├── docs/                     # PRD, SPEC, ARCHITECTURE, FLOWS, DESIGN, tasks
├── .agents/                  # Skills, subagents, workflow-state.json
└── AGENTS.md
```

### 2B. Next.js App Router (Fullstack Single Repo)
```text
<repo-root>/
├── src/
│   ├── app/                  # Thin route entrypoints, layouts, (route-groups)/, api/ route handlers
│   ├── features/             # Vertical slices (components/, hooks/, actions/, index.ts)
│   ├── server/               # Strictly server-only (`import "server-only"`)
│   │   ├── db/               # Drizzle/Prisma schema, migrations/, seeds/, client.ts
│   │   ├── services/         # Domain business logic / use cases
│   │   ├── repositories/     # Interfaces + mock/ and real DB adapters
│   │   ├── integrations/     # External vendor adapters (payments, email, storage) + mocks
│   │   ├── auth/             # Session/auth helpers & resource authorization guards
│   │   └── lib/              # Structured logger, error-to-HTTP mapper
│   ├── components/
│   │   ├── ui/               # Accessible primitives (Radix/Base UI/shadcn, DatePicker, Select, ...)
│   │   └── shared/           # Reusable cross-feature UI composites
│   ├── hooks/                # Shared client hooks
│   ├── schemas/              # Shared Zod/Valibot schemas (used by BOTH forms and server handlers)
│   ├── lib/                  # Isomorphic pure utilities (formatters, id, cn)
│   └── config/               # Split validated env (client-env.ts vs server-env.ts)
├── tests/
│   ├── integration/          # Repository/DB & API route integration tests
│   └── e2e/                  # playwright-cli E2E journeys
└── docs/ | .agents/ | AGENTS.md
```
> **Trap to avoid**: Never place reusable components, hooks, or services inside `src/app/`—keep `src/app/` strictly for thin route files (`page.tsx`, `layout.tsx`, `route.ts`, `loading.tsx`, `error.tsx`).

### 2C. SvelteKit (Fullstack Single Repo)
```text
src/
├── routes/                   # Thin +page.svelte, +page.server.ts, +server.ts entrypoints
└── lib/
    ├── server/               # Framework-enforced server-only (db/, services/, repositories/, auth/, integrations/)
    ├── features/<feature>/   # Client feature components, stores, helpers
    ├── components/
    │   ├── ui/               # Accessible primitives (Bits UI / Melt UI, Select, DatePicker, Dialog)
    │   └── shared/           # Reusable cross-feature composites
    ├── schemas/              # Shared validation schemas & types
    ├── utils/                # Isomorphic pure utilities
    └── config/               # Env helpers ($env/static/public vs $env/static/private)
```

### 2D. Nuxt 3/4 (Fullstack Single Repo)
```text
app/                          # Client & universal Vue layer
├── pages/                    # Thin file-based routes
├── layouts/
├── features/<feature>/       # Domain components & feature composables
├── components/
│   ├── ui/                   # Accessible primitives (Reka UI / Nuxt UI)
│   └── shared/               # Cross-feature composites
├── composables/              # Shared reusable composables
└── assets/styles/            # Design tokens & CSS
server/                       # Nitro server-only layer
├── api/                      # Thin route handlers
├── services/                 # Domain business logic
├── repositories/             # Interfaces + mock/ and DB adapters
├── db/                       # Schema, migrations, seeds
└── utils/                    # Server logger, auth guards, error mapper
shared/                       # Nuxt 4 shared isomorphic layer (schemas/, types/, utils/)
```

---

## 3. Dedicated Backend API Patterns

### 3A. Node.js / TypeScript — Lightweight (Fastify / Hono / Express)
```text
<repo-root>/
├── src/
│   ├── server.ts             # Process startup & graceful shutdown
│   ├── app.ts                # Testable app factory (middleware, routes, error handler)
│   ├── modules/<domain>/     # <domain>.routes.ts, .service.ts, .repository.ts, .schema.ts, __tests__/
│   ├── db/                   # schema/, migrations/, seeds/, client.ts
│   ├── integrations/         # External vendor adapters + mock implementations
│   ├── shared/               # errors/, middleware/, logging/, utils/
│   └── config/               # Startup-validated env schema
├── tests/integration/        # API + isolated DB integration suites
└── docker-compose.yml | docs/ | .agents/ | AGENTS.md
```

### 3B. Node.js / TypeScript — NestJS
```text
src/
├── main.ts | app.module.ts
├── modules/<domain>/         # <domain>.module.ts, .controller.ts, .service.ts, .repository.ts, dto/, entities/
├── database/                 # ORM module, schema, migrations/, seeds/
├── integrations/             # Injectable adapter modules + mock providers
├── common/                   # filters/ (error envelope), guards/, interceptors/, pipes/, decorators/, logger/
└── config/                   # ConfigModule + validated schema
```

### 3C. Python (FastAPI / Litestar)
```text
<repo-root>/
├── app/
│   ├── main.py               # ASGI factory, lifespan, middleware, exception handlers
│   ├── core/                 # Pydantic Settings config, structured logging, auth/security, domain errors
│   ├── db/                   # Engine/session, base, migrations/ (Alembic), seeds/
│   ├── modules/<domain>/     # router.py, service.py, repository.py, models.py, schemas.py
│   ├── integrations/         # External client adapters + mocks
│   └── shared/               # Pagination, date/money helpers, common FastAPI dependencies
├── tests/                    # unit/, integration/, conftest.py (isolated DB + fixtures)
└── pyproject.toml | docker-compose.yml | docs/ | .agents/ | AGENTS.md
```

### 3D. Go (Chi / Echo / Fiber / `net/http`) & Rust (Axum / Actix)
- **Go**:
  ```text
  cmd/api/main.go
  internal/
  ├── config/                 # Validated env config
  ├── platform/               # DB pool, slog logger, HTTP error envelope, auth middleware
  ├── <domain>/               # handler.go, service.go, repository.go, model.go, *_test.go
  ├── integrations/           # External service interfaces + real/mock adapters
  └── shared/                 # Pagination, validation, typed domain errors
  migrations/                 # goose / golang-migrate SQL files
  ```
- **Rust (Axum)**:
  ```text
  src/
  ├── main.rs | app.rs        # Router assembly & AppState DI (testable without TCP bind)
  ├── config.rs | error.rs    # Typed env config & AppError -> IntoResponse envelope
  ├── db/                     # Pool setup, transaction helpers, seeds
  ├── modules/<domain>/       # routes.rs, service.rs, repository.rs, dto.rs
  ├── integrations/           # Trait-based external adapters + mocks
  └── shared/                 # Pagination, validation, id/time helpers
  migrations/ | tests/
  ```

### 3E. Batteries-Included Fullstack (Laravel / Django)
- **Laravel**: `app/Domains/<Domain>/` (`Actions/`, `Services/`, `Repositories/`, `Data/` DTOs, `Models/`), keeping `app/Http/Controllers/` thin + `app/Http/Requests/` for validation + `database/migrations/` & `seeders/` + `resources/js/` (if Inertia/Vue/React using Pattern 2A inside `resources/js/`).
- **Django**: `config/` (settings split, urls, asgi/wsgi) + `apps/<domain>/` (`models.py`, `services.py`, `repositories.py` or `selectors.py`, `schemas.py`/`serializers.py`, `views.py` thin, `tests/`) + `apps/common/` (errors, pagination, base models).

---

## 4. Mobile App Patterns (Local-DB Only or Backend-Connected)

### 4A. React Native / Expo (Expo Router)
```text
<repo-root>/
├── src/
│   ├── app/                  # Expo Router screens & layouts ONLY (no helper/component files here!)
│   ├── features/<feature>/   # components/, hooks/, services/, __tests__/, index.ts
│   ├── components/
│   │   ├── ui/               # Accessible mobile primitives (BottomSheetSelect, DatePickerSheet, Button, ...)
│   │   └── shared/           # Reusable cross-screen composites
│   ├── db/                   # Local DB (Expo SQLite + Drizzle / WatermelonDB / Realm) schema, migrations, seeds
│   ├── repositories/         # Interfaces + mock/ and local-db/ (or api/) adapters
│   ├── schemas/              # Single-source Zod schemas & types
│   ├── hooks/                # Shared hooks (network, keyboard, haptics, theme)
│   ├── lib/                  # Pure formatters, id, typed errors
│   └── config/               # Typed constants & env
├── tests/e2e/                # Maestro / Detox flows
└── app.config.ts | docs/ | .agents/ | AGENTS.md
```
> **Trap to avoid**: Expo Router treats every file inside `src/app/` as a route. Keep all components, hooks, and business logic in `src/features/` and `src/components/`.

### 4B. Flutter (Dart)
```text
<repo-root>/
├── lib/
│   ├── main.dart             # Bootstrap, ProviderScope/DI, global error handlers
│   ├── app/                  # GoRouter routes, ThemeData & design tokens
│   ├── features/<feature>/
│   │   ├── presentation/     # Screens, feature widgets, Riverpod/Bloc controllers
│   │   ├── domain/           # Immutable entities, repository interfaces, pure domain rules
│   │   └── data/             # Mock & real (Drift/SQLite or API) repositories + DTOs
│   └── core/
│       ├── widgets/          # Reusable UI primitives (AppSelectSheet, AppDatePicker, AppDialog, ...)
│       ├── database/         # Drift/Isar tables, versioned onUpgrade migrations, seeders
│       ├── errors/           # Typed Failure/Result & error mapping
│       ├── utils/            # Pure formatters & validators
│       └── config/           # Env & app constants
├── test/                     # Unit & widget tests mirroring lib/
├── integration_test/         # End-to-end device/simulator tests
└── pubspec.yaml | docs/ | .agents/ | AGENTS.md
```

---

## 5. Desktop App Patterns (Tauri / Electron)

### 5A. Tauri (Web UI + Rust Core)
```text
<repo-root>/
├── src/                      # Frontend UI (follows Pattern 2A, calls typed IPC wrapper in repositories/ipc/)
├── src-tauri/
│   └── src/
│       ├── main.rs | lib.rs  # App setup, plugin registration, managed state
│       ├── commands/         # Thin #[tauri::command] IPC handlers
│       ├── services/         # Domain logic
│       ├── repositories/     # Local SQLite / filesystem persistence + migrations
│       └── error.rs          # Serializable typed IPC error envelope
└── tests/e2e/ | docs/ | .agents/ | AGENTS.md
```

### 5B. Electron (TypeScript)
```text
src/
├── main/                     # Node main process (ipc/, services/, repositories/, db/, window.ts)
├── preload/                  # Strictly allowlisted contextBridge API (zero raw ipcRenderer exposure!)
├── renderer/                 # Browser UI (follows Pattern 2A, talks only to window.api bridge)
└── shared/                   # IPC channel contracts, Zod schemas, domain types shared by main & renderer
```

---

## 6. CLI / Headless Worker Pattern
```text
src/
├── cli/                      # Thin command parsers & terminal output formatting (JSON + human modes)
├── core/                     # Pure domain logic, services, schemas (100% testable without CLI I/O)
├── adapters/                 # Filesystem, SQLite, HTTP, or external tool adapters + mocks
└── config/                   # Validated env/config loader
tests/                        # Unit + CLI end-to-end fixture tests
```

---

## 7. Monorepo Patterns

### 7A. JS / TS Monorepo (`pnpm workspaces` + Turborepo / Nx)
```text
<repo-root>/
├── apps/
│   ├── web/                  # Web frontend (Pattern 2A or 2B internally)
│   ├── mobile/               # Optional mobile app (Pattern 4A internally)
│   └── api/                  # Optional dedicated API (Pattern 3A or 3B internally)
├── packages/
│   ├── schemas/              # Single source of truth: Zod/Valibot schemas, domain types, API contracts
│   ├── ui/                   # Shared accessible UI primitives & design tokens (if 2+ web apps share UI)
│   ├── db/                   # Shared ORM schema, migrations, seeds, DB client (if api + worker share DB)
│   ├── utils/                # Shared pure utilities (date, currency, id, typed errors)
│   └── config/               # Shared tsconfig, ESLint/Biome rules, Tailwind preset
├── tests/e2e/                # Cross-app E2E suites (playwright-cli)
├── docker-compose.yml        # Local DB / cache / services for one-command dev
├── pnpm-workspace.yaml | turbo.json
└── docs/ | .agents/ | AGENTS.md
```

### 7B. Polyglot Monorepo (e.g., Next.js/Flutter FE + Python/Go/Rust BE)
```text
<repo-root>/
├── apps/
│   ├── web/                  # TypeScript FE (Pattern 2A/2B) consuming generated client from contracts/
│   ├── mobile/               # Optional Flutter/RN app (Pattern 4A/4B)
│   └── api/                  # Python/Go/Rust BE (Pattern 3C/3D) serving contracts/openapi/spec.yaml
├── contracts/
│   └── openapi/              # Single source of truth OpenAPI/Proto specs + codegen script (TS/Dart/Go/Py)
├── infra/                    # docker-compose.yml, local dev scripts, CI configs
├── tests/e2e/                # Cross-stack E2E suites
└── docs/ | .agents/ | AGENTS.md
```
> **Polyglot Rule**: Never duplicate DTOs by hand across languages. Generate typed frontend/mobile API clients and validation schemas from `contracts/openapi/` (or `contracts/proto/`) as a single source of truth.

---

## 8. Parallel Subagent Ownership Seam Checklist

Before finalizing the folder tree in `docs/ARCHITECTURE.md`, verify that:
1. Shared UI primitives (`components/ui/`), shared schemas (`schemas/` or `packages/schemas`), persistence (`db/` or `repositories/`), and each domain feature (`features/<domain>/` or `modules/<domain>/`) occupy **disjoint directories**.
2. E2E & integration test suites (`tests/e2e/`, `tests/integration/`) sit cleanly outside source directories so QA subagents can author tests in parallel with zero merge conflicts.
3. Every folder in the emitted tree has a clear purpose—no empty speculative directories for unused layers.
