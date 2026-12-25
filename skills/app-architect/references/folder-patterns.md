# Stack-Adapted Folder Patterns

> Pick the simplest repo shape below, then emit **ONLY** the matching pattern(s) into `docs/ARCHITECTURE.md`.

## 1. Decision Matrix

| Profile | Shape | Pattern |
| :--- | :--- | :--- |
| Content-first web (Astro) | Single | **2E** |
| Client-only Web SPA / PWA | Single | **2A** |
| Fullstack Meta-Framework (Next/SvelteKit/Nuxt/Laravel/Django) | Single | **2B/2C/2D/3E** |
| Mobile (Local-DB or API client) | Single | **4A/4B** |
| Desktop (Tauri / Electron) | Single | **5A/5B** |
| Dedicated Backend API / CLI / Worker | Single | **3A–3D / 6** |
| Multi-app JS/TS (`pnpm` + Turborepo) | Monorepo | **7A** |
| Multi-app Polyglot (`contracts/` codegen) | Monorepo | **7B** |

Keep small feature slices flat until a role needs its own directory. Use disjoint feature ownership and dedicated shared modules where multiple features need the same contract or primitive.

## 2. Web & Fullstack
- **2A. SPA (React+Vite / Vue / Svelte)**: `src/{app/ (router, providers), features/<domain>/{components,hooks,services,__tests__,index.ts}, components/{ui,shared}, hooks/, schemas/, lib/, config/, styles/, repositories/{mock,local-db}}` + `tests/e2e/`.
- **2B. Next.js App Router**: Example `src/{app/ (thin route entry points), features/<domain>/{components,hooks,actions,services,schemas,index.ts,server.ts}, components/{ui,shared}, db/, lib/}`. The feature owns its server logic and exposes a guarded server entry. Keep the client-safe entry independent of server code. For an existing central server tree, map each feature's ownership and import paths to that layout. See the [Next.js profile](code-standard-guide.md#conditional-profile-for-nextjs).
- **2C. SvelteKit**: `src/routes/` (thin `+page`/`+server`) + `src/lib/server/{db,services,repositories,auth,integrations}/` + `src/lib/{features,components/{ui,shared},schemas,utils,config}/`.
- **2D. Nuxt 3/4**: `app/{pages,layouts,features/<domain>,components/{ui,shared},composables,assets/styles}/` + `server/{api,services,repositories,db,utils}/` + `shared/{schemas,types,utils}/`.
- **2E. Astro**. Use thin `src/pages/` routes with active directories for layouts, components, and content collections. Add server modules only for scoped server features.

## 3. Backend
- **3A. Fastify / Hono / Express**: `src/{server.ts, app.ts (factory), modules/<domain>/{routes,service,repository,schema,__tests__}, db/{schema,migrations,seeds,client}, integrations/, shared/{errors,middleware,logging,utils}, config/}` + `tests/integration/`.
- **3B. NestJS**: `src/{main.ts, app.module.ts, modules/<domain>/{module,controller,service,repository,dto,entities}, database/, integrations/, common/{filters,guards,interceptors,pipes,logger}, config/}`.
- **3C. Python (FastAPI / Litestar)**: `app/{main.py, core/{config,logging,auth,errors}, db/{session,migrations,seeds}, modules/<domain>/{router,service,repository,models,schemas}.py, integrations/, shared/}` + `tests/{unit,integration,conftest.py}`.
- **3D. Go / Rust (Axum)**:
  - Go: `cmd/api/main.go` + `internal/{config, platform, <domain>/{handler,service,repository,model,*_test}.go, integrations, shared}/` + `migrations/`.
  - Rust: `src/{main.rs, app.rs, config.rs, error.rs, db/, modules/<domain>/{routes,service,repository,dto}.rs, integrations/, shared/}` + `migrations/` + `tests/`.
- **3E. Laravel / Django**:
  - Laravel: `app/Domains/<Domain>/{Actions,Services,Repositories,Data,Models}` + thin `app/Http/{Controllers,Requests}/` + `database/{migrations,seeders}/` (+ `resources/js/` via 2A).
  - Django: `config/` + `apps/<domain>/{models,services,repositories,schemas,views,tests}` + `apps/common/`.

## 4. Mobile
- **4A. RN / Expo Router**: `src/{app/ (routes ONLY), features/<domain>/{components,hooks,services,__tests__,index.ts}, components/{ui,shared}, db/ (SQLite/migrations/seeds), repositories/{mock,local-db}, schemas/, hooks/, lib/, config/}` + `tests/e2e/` + `app.config.ts`.
- **4B. Flutter**: `lib/{main.dart, app/ (GoRouter, ThemeData), features/<domain>/{presentation,domain,data}, core/{widgets,database,errors,utils,config}}` + `test/` + `integration_test/`.

## 5. Desktop
- **5A. Tauri**: `src/` (2A + `repositories/ipc/`) + `src-tauri/src/{main.rs, lib.rs, commands/, services/, repositories/, error.rs}`.
- **5B. Electron**: `src/{main/{ipc,services,repositories,db,window.ts}, preload/ (allowlisted contextBridge ONLY), renderer/ (2A), shared/ (IPC contracts)}`.

## 6. CLI / Worker
- `src/{cli/ (thin parser + output), core/ (pure logic/schemas), adapters/ (FS/DB/HTTP + mocks), config/}` + `tests/`.

## 7. Monorepo
- **7A. JS/TS (`pnpm` + Turborepo)**: `apps/{web,mobile,api}/` (stack pattern inside each) + `packages/{schemas,ui,db,utils,config}/` + `tests/e2e/` + `docker-compose.yml` + `pnpm-workspace.yaml` + `turbo.json`.
- **7B. Polyglot**: `apps/{web,mobile,api}/` + `contracts/{openapi|proto}/` (codegen only—never hand-duplicate DTOs) + `infra/` + `tests/e2e/`.

## 8. Ownership Seam Check
1. `components/ui/`, `schemas/`, `db/`/`repositories/`, and each `features/<domain>/` (or `modules/<domain>/`) live in **disjoint directories**.
2. Give cross-feature E2E and integration suites a dedicated location. Feature integration tests can be colocated if the runner discovers them and the dedicated DB or service setup remains explicit.
3. Zero empty speculative folders.
