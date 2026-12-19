# Stack-Adapted Canonical Folder Architecture Guide

> Reference catalog for `app-architecture`. Pick the simplest repo shape via the Decision Matrix, then emit **ONLY** the pattern(s) matching the chosen stack into `docs/ARCHITECTURE.md`.

---

## 1. Repo Shape & Ceremony Decision Matrix

| Project Profile | Repo Shape | Pattern |
| :--- | :--- | :--- |
| Client-only Web SPA / PWA | Single Repo | **2A** |
| Fullstack Web Meta-Framework (Next.js / SvelteKit / Nuxt / Laravel / Django) | Single Repo | **2B / 2C / 2D / 3E** |
| Mobile App (Local-DB or consuming external API) | Single Repo | **4A / 4B** |
| Desktop App (Tauri / Electron) | Single Repo | **5A / 5B** |
| Dedicated Backend API or CLI / Worker | Single Repo | **3A–3D / 6** |
| Multi-app JS/TS (`web` + `api`/`mobile`/`worker`) | JS/TS Monorepo (`pnpm` + Turborepo) | **7A** |
| Multi-app Polyglot (e.g., TS/Flutter FE + Python/Go/Rust BE) | Polyglot Monorepo + `contracts/` | **7B** |

- **Ceremony Scaling**: For small apps (1–3 features), flatten single-file subfolders inside `features/<domain>/` while keeping strict separation of `components/ui/`, `schemas/`, `repositories/`, and `lib/`. For 4+ features or parallel multi-agent builds, keep disjoint vertical slices (`features/<domain>/` or `modules/<domain>/`).

---

## 2. Frontend & Fullstack Web Patterns

### 2A. Web SPA / Client-Only (React+Vite / Vue / Svelte)
```text
src/
├── app/                     # Router, root layout, providers, error boundary
├── features/<domain>/       # components/, hooks/, services/, __tests__/, index.ts (public barrel)
├── components/
│   ├── ui/                  # Domain-agnostic accessible primitives (Select, DatePicker, Dialog...)
│   └── shared/              # Reusable cross-feature composites (EmptyState, PageHeader, DataTable...)
├── hooks/ | schemas/ | lib/ | config/ | styles/
└── repositories/            # Interfaces + mock/ and local-db/ (IndexedDB/Dexie) adapters
tests/e2e/ | docs/ | .agents/ | AGENTS.md
```

### 2B. Next.js App Router (Fullstack Single Repo)
```text
src/
├── app/                     # Thin page.tsx, layout.tsx, route.ts, loading.tsx, error.tsx ONLY
├── features/<domain>/       # components/, hooks/, actions/, index.ts
├── server/                  # Strictly `import "server-only"`: db/, services/, repositories/, integrations/, auth/, lib/
├── components/              # ui/ (primitives) + shared/ (composites)
└── hooks/ | schemas/ | lib/ | config/ (client-env.ts vs server-env.ts)
tests/ (integration/, e2e/) | docs/ | .agents/ | AGENTS.md
```
> **Trap**: Never put reusable components, hooks, or business services inside `src/app/`.

### 2C. SvelteKit (Fullstack)
`src/routes/` (thin `+page`/`+server`) + `src/lib/server/` (framework-enforced server-only: `db/`, `services/`, `repositories/`, `auth/`, `integrations/`) + `src/lib/{features,components/ui,components/shared,schemas,utils,config}/`.

### 2D. Nuxt 3/4 (Fullstack)
`app/` (`pages/`, `layouts/`, `features/<domain>/`, `components/ui/`, `components/shared/`, `composables/`, `assets/styles/`) + `server/` (`api/`, `services/`, `repositories/`, `db/`, `utils/`) + `shared/` (`schemas/`, `types/`, `utils/`).

---

## 3. Dedicated Backend & Batteries-Included Patterns

- **3A. Node/TS Lightweight (Fastify / Hono / Express)**:
  `src/{server.ts, app.ts (testable factory), modules/<domain>/{routes,service,repository,schema,__tests__}, db/{schema,migrations,seeds,client}, integrations/, shared/{errors,middleware,logging,utils}, config/}` + `tests/integration/`.
- **3B. NestJS**:
  `src/{main.ts, app.module.ts, modules/<domain>/{module,controller,service,repository,dto,entities}, database/, integrations/, common/{filters,guards,interceptors,pipes,logger}, config/}`.
- **3C. Python (FastAPI / Litestar)**:
  `app/{main.py, core/{config,logging,auth,errors}, db/{session,migrations,seeds}, modules/<domain>/{router,service,repository,models,schemas}.py, integrations/, shared/}` + `tests/{unit,integration,conftest.py}`.
- **3D. Go / Rust (Axum)**:
  - *Go*: `cmd/api/main.go` + `internal/{config, platform, <domain>/{handler,service,repository,model,*_test}.go, integrations, shared}/` + `migrations/`.
  - *Rust*: `src/{main.rs, app.rs, config.rs, error.rs, db/, modules/<domain>/{routes,service,repository,dto}.rs, integrations/, shared/}` + `migrations/` + `tests/`.
- **3E. Laravel / Django**:
  - *Laravel*: `app/Domains/<Domain>/{Actions,Services,Repositories,Data,Models}` + thin `app/Http/Controllers/` & `Requests/` + `database/{migrations,seeders}/` + optional Inertia `resources/js/` (Pattern 2A).
  - *Django*: `config/` + `apps/<domain>/{models,services,repositories,schemas,views,tests}` + `apps/common/`.

---

## 4. Mobile Patterns

### 4A. React Native / Expo (Expo Router)
```text
src/
├── app/                     # Expo Router screens & layouts ONLY (every file here is a route!)
├── features/<domain>/       # components/, hooks/, services/, __tests__/, index.ts
├── components/              # ui/ (BottomSheetSelect, DatePickerSheet...) + shared/
├── db/                      # Local SQLite+Drizzle/WatermelonDB schema, migrations, seeds
├── repositories/            # Interfaces + mock/ and local-db/ (or api/) adapters
└── schemas/ | hooks/ | lib/ | config/
tests/e2e/ (Maestro/Detox) | app.config.ts | docs/ | .agents/ | AGENTS.md
```

### 4B. Flutter (Dart)
```text
lib/
├── main.dart | app/ (GoRouter, ThemeData & tokens)
├── features/<domain>/{presentation/, domain/, data/}
└── core/{widgets/, database/ (Drift+onUpgrade+seeds), errors/, utils/, config/}
test/ | integration_test/ | pubspec.yaml | docs/ | .agents/ | AGENTS.md
```

---

## 5. Desktop Patterns

- **5A. Tauri**: `src/` (Pattern 2A calling typed IPC wrapper in `repositories/ipc/`) + `src-tauri/src/{main.rs, lib.rs, commands/, services/, repositories/, error.rs}`.
- **5B. Electron**: `src/{main/{ipc,services,repositories,db,window.ts}, preload/ (allowlisted contextBridge ONLY—never raw ipcRenderer), renderer/ (Pattern 2A), shared/ (IPC contracts & Zod schemas)}`.

---

## 6. CLI / Headless Worker Pattern
`src/{cli/ (thin parser + JSON/human output), core/ (pure domain logic & schemas), adapters/ (FS/DB/HTTP + mocks), config/}` + `tests/`.

---

## 7. Monorepo Patterns

- **7A. JS/TS Monorepo (`pnpm` + Turborepo)**:
  `apps/{web, mobile, api}/` (each follows its stack pattern internally) + `packages/{schemas, ui, db, utils, config}/` + `tests/e2e/` + `docker-compose.yml` + `pnpm-workspace.yaml` + `turbo.json`.
- **7B. Polyglot Monorepo**:
  `apps/{web, mobile, api}/` + `contracts/openapi/` (or `proto/` + codegen scripts so DTOs are **never** hand-duplicated across languages) + `infra/` + `tests/e2e/`.

---

## 8. Parallel Ownership Seam Checklist
Before finalizing `docs/ARCHITECTURE.md`:
1. UI primitives (`components/ui/`), schemas (`schemas/`), persistence (`db/`/`repositories/`), and each domain slice (`features/<domain>/` or `modules/<domain>/`) occupy **disjoint directories**.
2. E2E & integration suites (`tests/e2e/`, `tests/integration/`) sit outside source folders so QA subagents edit with zero conflicts.
3. Zero empty speculative directories for unused layers.
