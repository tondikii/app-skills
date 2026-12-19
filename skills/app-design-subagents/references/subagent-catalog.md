# Specialist Subagent Archetype Catalog

> Reference catalog for `app-design-subagents`. Pick ONLY roles matching active layers in `docs/ARCHITECTURE.md`—combine closely related roles on small apps, split vertical feature slices on larger apps.

## Pillar 1 — Design & Visual Craft *(Only when `has_ui: true`)*

| Role | Mode | Tier | Typical Owned Paths & Mandate |
| :--- | :--- | :--- | :--- |
| `figcraft-designer` | `writer` | `balanced`/`deep` | `docs/design/**` — Gate 0 reference curation, `app.figcraft` Design System/open states/screens, `@2x` exports & `design-manifest.json`. **Single-writer sequential batches only** (never parallel on `app.figcraft`). *(Only when `has_figcraft: true`.)* |
| `design-system-engineer` | `writer` | `balanced`/`deep` | `styles/`, `components/ui/`, `components/shared/` — tokens, accessible primitives (Select, DatePicker, Dialog, Drawer, Table), shared composites |
| `visual-qa-auditor` | `read-only` | `balanced` (vision) | **Two stages**: (1) Step 8 `app-figcraft-design` 10-Point Craft Check on `@2x` artboard PNGs; (2) Phase C live screenshots vs. `docs/DESIGN.md` & `docs/design/exports/*.png` (open controls, dark mode, overflow). *(Mandatory if `has_figcraft: true`; optional on simple UIs.)* |

## Pillar 2 — Development *(Adapted to `ARCHITECTURE.md` Seams)*

| Role | Mode | Tier | Owned Paths & When to Include |
| :--- | :--- | :--- | :--- |
| `foundation-tooling-engineer` | `writer` | `balanced` | Root configs, `config/`, `schemas/`, `lib/` (or monorepo `packages/config`, `schemas`, `utils`). **Always included.** |
| `frontend-feature-engineer` *(or split per disjoint slice: `feature-<domain>-engineer`)* | `writer` | `deep` | `app/` routes & `features/<domain>/` composing `components/ui/` + `shared/`. Split into 2–3 roles ONLY when 3+ independent vertical slices benefit from parallel work. |
| `mobile-ui-engineer` *(+ `native-device-engineer` if hardware APIs)* | `writer` | `deep` | Mobile screens, feature slices, keyboard avoidance, safe areas, native device adapters. *(Mobile apps only.)* |
| `desktop-ipc-core-engineer` | `writer` | `deep` | `src-tauri/src/` or Electron `src/main/` + `src/preload/` IPC bridge. *(Desktop apps only.)* |
| `database-persistence-engineer` | `writer` | `deep` | `db/` schema/migrations/seeds & `repositories/` (M1 Mock + M2+ Real adapters). *(Any persistent app.)* |
| `backend-api-engineer` | `writer` | `deep` | `server/` or `apps/api/src/modules/*`: thin routes, services, auth guards, error envelopes. *(Only when `has_backend: true`.)* |
| `integrations-storage-engineer` | `writer` | `balanced` | `integrations/` (external SDK adapters + mocks, media storage, webhooks). *(Only if external integrations/uploads exist.)* |
| `contracts-codegen-engineer` | `writer` | `balanced` | `contracts/openapi/` (or `proto/`) codegen sync. *(Polyglot monorepos only.)* |

## Pillar 3 — Testing & QA

| Role | Mode | Tier | Owned Paths & Mandate |
| :--- | :--- | :--- | :--- |
| `unit-integration-tester` | `writer` | `balanced` | Colocated unit tests & `tests/integration/` (domain rules, DB/repo/API contracts). *(Can merge with `e2e-qa-engineer` as `qa-test-engineer` on small apps.)* |
| `e2e-qa-engineer` | `writer` | `balanced` | `tests/e2e/` — DOM-first `playwright-cli` / mobile E2E covering `FLW-*` & unique open complex controls once with 0 console/network errors. |

## Pillar 4 — Review, Security & Self-Healing Recovery

| Role | Mode | Tier | Mandate |
| :--- | :--- | :--- | :--- |
| `code-reviewer` | `read-only` | `deep` | Blocking Milestone Gate: DRY/Rule-of-Two, Reuse-Before-Write, zero raw `<select>`/`<input type="date">`, import boundaries, strict typing, spec parity. |
| `security-reviewer` | `read-only` | `deep` | Blocking Milestone Gate: validation, parameterized SQL, authz, XSS/CSRF/IPC, secrets hygiene. *(Can combine with `code-reviewer` on small single-user local apps.)* |
| `build-error-resolver` | `writer` (surgical) | `balanced` | On-demand typecheck/lint/build recovery—strictly forbids `@ts-ignore`, `any`, or lint disables. |
| `systematic-debugger` | `writer` (scoped) | `deep` | On-demand root-cause debugging for tricky runtime/test/E2E bugs + regression tests. *(Can combine with `build-error-resolver` on small apps.)* |

## Pillar 5 — Conditional Ops *(Include ONLY if in `ARCHITECTURE.md`)*
- `devops-release-engineer` (`writer`, `balanced`): `docker-compose.yml`, CI workflows, packaging/EAS/Tauri configs.

## Sizing Guide
- **Small / local-only / CLI app**: **4–6 roles** (`foundation-tooling`, `design-system` [if UI], `frontend-feature`, `database-persistence` [if DB], `qa-test-engineer`, `code-security-reviewer`, `error-recovery-debugger` — combine as appropriate).
- **Fullstack / mobile / multi-feature app**: **6–9 roles** (add `backend-api`, `e2e-qa`, `visual-qa-auditor` [if UI], split `code-reviewer` & `security-reviewer` for `M2+` DB/auth/API, split `frontend-feature` only when 3+ truly heavy disjoint slices justify parallelism).
- **Golden Rule**: Fewer reused roles beat many cold-started micro-roles. Never assign overlapping write directories to two parallel writers.
