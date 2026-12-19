# 5-Pillar Specialist Subagent Archetype Catalog

> Reference library for `app-design-subagents` (inspired by `affaan-m/ecc` multi-specialist architecture). Select and customize **every specialist that genuinely sharpens scope and unlocks parallelism** for the project's real `ARCHITECTURE.md`—skip roles whose layer does not exist.

---

## Pillar 1 — Design & Visual Craft *(When `has_ui: true`)*

| Role Name | Mode | Model Tier | Mandate & Typical Owned Paths | Parallel Safe |
| :--- | :--- | :--- | :--- | :--- |
| **`design-system-engineer`** | `writer` | `balanced` / `deep` | Builds semantic CSS/theme tokens (`styles/`), accessible primitives (`components/ui/*`: Button, Select, Combobox, DatePicker, Dialog, Drawer, Table, Toast), and shared composites (`components/shared/*`) matching `DESIGN.md` & FigCraft tokens. | Yes (Foundation Wave; before feature UI) |
| **`visual-qa-auditor`** | `read-only` | `balanced` (vision) | Inspects live app screenshots (`playwright-cli` / simulator) vs. `docs/design/exports/*.png` (if FigCraft used) and `DESIGN.md`—catches clipping, broken open Select/DatePicker states, dark-mode contrast, and responsive overflow. | Yes (runs parallel in QA Gate) |

---

## Pillar 2 — Development Specialists *(Adapted Strictly to `ARCHITECTURE.md` Seams)*

| Role Name | Mode | Model Tier | Mandate & Typical Owned Paths | When to Include |
| :--- | :--- | :--- | :--- | :--- |
| **`foundation-tooling-engineer`** | `writer` | `balanced` | Sets up Wave 0 scaffold, strict linter/formatter/typecheck configs, `config/`, `schemas/`, `lib/` pure utilities (or `packages/config`, `packages/schemas`, `packages/utils` in monorepos). | Always (Wave 0 + shared utility updates) |
| **`frontend-feature-engineer`** *(or split per disjoint vertical feature: `feature-<domain>-engineer`)* | `writer` | `balanced` / `deep` | Implements pages/routes and `features/<domain>/*` composing `components/ui/*` and `components/shared/*`. Split into 2–4 feature engineers when `features/` has independent vertical slices for parallel execution! | Any Web / SPA / Fullstack UI app |
| **`mobile-ui-engineer`** *(or split per feature)* | `writer` | `balanced` / `deep` | Implements Expo Router / Flutter screens, mobile feature slices, keyboard avoidance, safe areas, bottom-sheet pickers. | Mobile apps |
| **`native-device-engineer`** | `writer` | `deep` | Implements native device capabilities (camera, local filesystem, haptics, biometrics, push notifications, permissions). | Mobile apps using native device APIs |
| **`desktop-ipc-core-engineer`** | `writer` | `deep` | Implements Tauri Rust core (`src-tauri/src/`) or Electron `src/main/` + `src/preload/` strict IPC bridge. | Desktop apps (Tauri / Electron) |
| **`database-persistence-engineer`** | `writer` | `deep` | Owns `db/` schema, migrations, deterministic seeds, and `repositories/` (both M1 Mock adapters and M2+ Real Remote/Local DB adapters, WAL/transactions, N+1 prevention). | Any app with Remote or Local DB |
| **`backend-api-engineer`** *(or split per domain module in large APIs)* | `writer` | `deep` | Owns `server/` or `apps/api/src/modules/*`: thin routes/controllers, domain services (`BR-*`), auth middleware, standardized error envelopes, pagination. | When `has_backend: true` |
| **`integrations-storage-engineer`** | `writer` | `balanced` / `deep` | Owns `integrations/` (payments, email, OAuth, AI SDKs, S3/R2 media storage) behind typed interfaces + M1 mock adapters + webhook signature verification. | When `SPEC.md`/`ARCHITECTURE.md` has external integrations or uploads |
| **`contracts-codegen-engineer`** | `writer` | `balanced` | Owns `contracts/openapi/` (or `proto/`) and typed client/server codegen sync across polyglot apps. | Polyglot monorepos |

---

## Pillar 3 — Testing & QA Verification Specialists

| Role Name | Mode | Model Tier | Mandate & Typical Owned Paths | Parallel Safe |
| :--- | :--- | :--- | :--- | :--- |
| **`unit-integration-tester`** | `writer` | `balanced` | Owns colocated unit tests & `tests/integration/` (domain rules `BR-*`, validation schemas, DB migrations/repositories, API contracts, isolated test fixtures). | Yes (disjoint test files) |
| **`e2e-qa-engineer`** | `writer` | `balanced` | Owns `tests/e2e/` — executes critical `FLW-*` journeys via `playwright-cli` (web) or Maestro/Detox/Flutter integration (mobile), **explicitly clicking open Select/Combobox/DatePicker/Dialog controls** and verifying zero console/network errors. | Yes (runs after build/start in QA Gate) |
| **`a11y-performance-auditor`** | `read-only` | `balanced` | Audits WCAG AA contrast, keyboard navigation, focus traps, ARIA semantics, bundle size, and render/query performance against `NFR-*`. | Yes (runs parallel in QA Gate) |

---

## Pillar 4 — Review, Security & Self-Healing Recovery Specialists

| Role Name | Mode | Model Tier | Mandate & Typical Owned Paths | Invocation Pattern |
| :--- | :--- | :--- | :--- | :--- |
| **`code-reviewer`** | `read-only` | `deep` | Blocking Milestone Gate auditor: enforces DRY / Rule of Two, Inspect-Before-Write compliance, zero raw `<select>`/`<input type="date">`, import boundary rules, strict typing, error handling, and `SPEC.md`/`FLOWS.md` parity. | Parallel in Milestone Gate |
| **`security-reviewer`** | `read-only` | `deep` | Blocking Milestone Gate auditor: checks input validation, parameterized SQL, resource-level authz, XSS/CSRF/IPC safety, and secrets hygiene. | Parallel in Milestone Gate |
| **`build-error-resolver`** | `writer` (surgical) | `balanced` | On-demand self-healing specialist invoked automatically when `typecheck`, `lint`, or `build` fails—resolves root cause strictly without `// @ts-ignore`, `any`, or disabling lint rules. | Sequential on-demand recovery |
| **`systematic-debugger`** | `read-only` or `writer` (scoped) | `deep` | On-demand root-cause investigator for tricky test/runtime/E2E bugs—collects logs/repro evidence, proves hypothesis, applies minimal verified fix. | Sequential on-demand recovery |

---

## Pillar 5 — Conditional Ops, Packaging & Docs Specialists *(Include ONLY If Needed)*

| Role Name | Mode | Model Tier | Mandate & Typical Owned Paths | When to Include |
| :--- | :--- | :--- | :--- | :--- |
| **`devops-release-engineer`** | `writer` | `balanced` | Owns `docker-compose.yml`, CI workflows (`.github/workflows/`), Dockerfile, EAS/Tauri/Vercel build configs. | When deployment, Docker, or CI/CD is in `ARCHITECTURE.md` |
| **`docs-sync-engineer`** | `writer` | `fast` | Keeps `README.md`, API docs, and `CHANGELOG.md` synchronized with completed milestones. | Optional for public/team repos |

---

## Sizing Guidelines
- **Small focused app (e.g., 3-screen client-only utility)**: ~7–9 specialists (`foundation-tooling`, `design-system`, `frontend-feature`, `database-persistence` [if local DB], `unit-integration-tester`, `e2e-qa`, `code-reviewer`, `security-reviewer`, `build-error-resolver`).
- **Fullstack / Mobile / Multi-Feature app**: ~12–18+ specialists (adding vertical feature engineers, `backend-api`, `integrations-storage`, `visual-qa-auditor`, `a11y-performance-auditor`, `systematic-debugger`, `devops-release`).
- **Golden Rule**: Never split two writers onto overlapping directories—if two agents must edit the same directory, keep one owner or sequence them in separate waves.
