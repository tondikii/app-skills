# Stack-Adapted Folder Patterns

Pick the simplest shape below; jump straight to its anchor and emit **only** the matching pattern into `docs/ARCHITECTURE.md`.

## 1. Decision Matrix

| Profile | Shape | Pattern |
| :--- | :--- | :--- |
| Content-first web (Astro) | Single | [2E](#2-web--fullstack) |
| Client-only Web SPA / PWA | Single | [2A](#2-web--fullstack) |
| Fullstack Meta-Framework (Next/SvelteKit/Nuxt/Laravel/Django) | Single | [2B / 2C / 2D](#2-web--fullstack) / [3E](#3-backend) |
| Mobile (Local-DB or API client) | Single | [4A / 4B](#4-mobile) |
| Desktop (Tauri / Electron) | Single | [5A / 5B](#5-desktop) |
| Dedicated Backend API / CLI / Worker | Single | [3A–3D](#3-backend) / [6](#6-cli--worker) |
| Multi-app JS/TS (`pnpm` + Turborepo) | Monorepo | [7A](#7-monorepo) |
| Multi-app Polyglot (`contracts/` codegen) | Monorepo | [7B](#7-monorepo) |

Keep small slices flat until a role needs its own directory. Use disjoint feature ownership and dedicated shared modules.

## 2. Web & Fullstack
- **2A. SPA (React+Vite / Vue / Svelte):** `src/{app/ (router, providers), features/<d>/{components,hooks,services,__tests__,index.ts}, components/{ui,shared}, hooks/, schemas/, lib/, config/, styles/, repositories/{mock,local-db}}` + `tests/e2e/`.
- **2B. Next.js App Router:** `src/{app/ (thin routes), features/<d>/{components,hooks,actions,services,schemas,index.ts,server.ts}, components/{ui,shared}, db/, lib/}` (client-safe `index.ts`, guarded `server.ts`; see [code-standard-frontend.md](code-standard-frontend.md) and [code-standard-backend.md](code-standard-backend.md)).
- **2C. SvelteKit:** `src/routes/` (thin `+page`/`+server`) + `src/lib/server/{db,services,repositories,auth,integrations}/` + `src/lib/{features,components/{ui,shared},schemas,utils,config}/`.
- **2D. Nuxt 3/4:** `app/{pages,layouts,features/<d>,components/{ui,shared},composables,assets/styles}/` + `server/{api,services,repositories,db,utils}/` + `shared/{schemas,types,utils}/`.
- **2E. Astro:** thin `src/pages/` with active `layouts/`, `components/`, and content collections; add server modules only when scoped.

## 3. Backend
- **3A. Fastify / Hono / Express:** `src/{server.ts, app.ts, modules/<d>/{routes,service,repository,schema,__tests__}, db/{schema,migrations,seeds,client}, integrations/, shared/{errors,middleware,logging,utils}, config/}` + `tests/integration/`.
- **3B. NestJS:** `src/{main.ts, app.module.ts, modules/<d>/{module,controller,service,repository,dto,entities}, database/, integrations/, common/{filters,guards,interceptors,pipes,logger}, config/}`.
- **3C. Python (FastAPI / Litestar):** `app/{main.py, core/{config,logging,auth,errors}, db/{session,migrations,seeds}, modules/<d>/{router,service,repository,models,schemas}.py, integrations/, shared/}` + `tests/{unit,integration,conftest.py}`.
- **3D. Go / Rust (Axum):**
  - Go: `cmd/api/main.go` + `internal/{config,platform,<d>/{handler,service,repository,model,*_test}.go,integrations,shared}/` + `migrations/`.
  - Rust: `src/{main.rs, app.rs, config.rs, error.rs, db/, modules/<d>/{routes,service,repository,dto}.rs, integrations/, shared/}` + `migrations/` + `tests/`.
- **3E. Laravel / Django:**
  - Laravel: `app/Domains/<D>/{Actions,Services,Repositories,Data,Models}` + thin `app/Http/{Controllers,Requests}/` + `database/{migrations,seeders}/`.
  - Django: `config/` + `apps/<d>/{models,services,repositories,schemas,views,tests}` + `apps/common/`.

## 4. Mobile
- **4A. RN / Expo Router:** `src/{app/ (routes ONLY), features/<d>/{components,hooks,services,__tests__,index.ts}, components/{ui,shared}, db/, repositories/{mock,local-db}, schemas/, hooks/, lib/, config/}` + `tests/e2e/` + `app.config.ts`.
- **4B. Flutter:** `lib/{main.dart, app/ (GoRouter, ThemeData), features/<d>/{presentation,domain,data}, core/{widgets,database,errors,utils,config}}` + `test/` + `integration_test/`.

## 5. Desktop
- **5A. Tauri:** `src/` (2A + `repositories/ipc/`) + `src-tauri/src/{main.rs, lib.rs, commands/, services/, repositories/, error.rs}`.
- **5B. Electron:** `src/{main/{ipc,services,repositories,db,window.ts}, preload/ (allowlisted contextBridge ONLY), renderer/ (2A), shared/ (IPC contracts)}`.

## 6. CLI / Worker
- `src/{cli/ (thin parser + output), core/ (pure logic/schemas), adapters/ (FS/DB/HTTP + mocks), config/}` + `tests/`.

## 7. Monorepo
- **7A. JS/TS (`pnpm` + Turborepo):** `apps/{web,mobile,api}/` + `packages/{schemas,ui,db,utils,config}/` + `tests/e2e/` + `docker-compose.yml` + `pnpm-workspace.yaml` + `turbo.json`.
- **7B. Polyglot:** `apps/{web,mobile,api}/` + `contracts/{openapi|proto}/` (codegen only) + `infra/` + `tests/e2e/`.

## 8. Ownership Seam Check
1. `components/ui/`, `schemas/`, `db/`/`repositories/`, and each `features/<d>/` live in **disjoint directories**.
2. Cross-feature E2E/integration suites have dedicated paths. Zero empty speculative folders.
