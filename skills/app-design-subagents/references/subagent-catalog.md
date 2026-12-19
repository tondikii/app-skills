# Specialist Subagent Catalog

> Select ONLY roles matching active layers in `ARCHITECTURE.md`. Fewer reused roles beat many micro-roles.

| Pillar | Role | Mode | Tier | Owned Paths / Mandate |
| :--- | :--- | :--- | :--- | :--- |
| Design *(if UI)* | `figcraft-designer` | `writer` | `balanced`/`deep` | `docs/design/**` — sequential single-writer only *(only if `has_figcraft`)* |
| Design *(if UI)* | `design-system-engineer` | `writer` | `balanced`/`deep` | `styles/`, `components/{ui,shared}/` — tokens, accessible primitives, composites |
| Design *(if UI)* | `visual-qa-auditor` | `read-only` | `balanced` (vision) | Step 8 `@2x` 10-Point check + Phase C live visual parity *(mandatory if `has_figcraft`)* |
| Dev | `foundation-tooling-engineer` | `writer` | `balanced` | Root configs, `config/`, `schemas/`, `lib/` *(always included)* |
| Dev | `frontend-feature-engineer` | `writer` | `deep` | `app/`, `features/<domain>/` *(split into 2–3 slices only if 3+ heavy parallel slices)* |
| Dev *(mobile)* | `mobile-ui-engineer` | `writer` | `deep` | Mobile screens, safe areas, keyboard avoidance *(+ native adapter role if hardware APIs)* |
| Dev *(desktop)* | `desktop-ipc-core-engineer` | `writer` | `deep` | `src-tauri/src/` or Electron `src/{main,preload}/` |
| Dev *(DB)* | `database-persistence-engineer` | `writer` | `deep` | `db/` migrations/seeds & `repositories/` (Mock + Real adapters) |
| Dev *(BE)* | `backend-api-engineer` | `writer` | `deep` | `server/` or `apps/api/src/modules/*` |
| Dev *(ext)* | `integrations-storage-engineer` | `writer` | `balanced` | `integrations/` (SDK adapters/mocks, storage, webhooks) |
| Dev *(polyglot)* | `contracts-codegen-engineer` | `writer` | `balanced` | `contracts/{openapi|proto}/` codegen sync |
| QA | `unit-integration-tester` | `writer` | `balanced` | Unit + `tests/integration/` *(merge w/ E2E as `qa-test-engineer` on small apps)* |
| QA | `e2e-qa-engineer` | `writer` | `balanced` | `tests/e2e/` — DOM-first `playwright-cli`/mobile E2E, unique controls once |
| Review | `code-reviewer` | `read-only` | `deep` | Blocking: DRY, Reuse-Before-Write, primitive bans, boundaries, types, spec parity |
| Review | `security-reviewer` | `read-only` | `deep` | Blocking: validation, SQL params, authz, XSS/CSRF/IPC, secrets *(combine w/ code-reviewer on small local/mock apps)* |
| Recovery | `build-error-resolver` | `writer` | `balanced` | Failing files only; no `@ts-ignore`/`any`/disables |
| Recovery | `systematic-debugger` | `writer` | `deep` | Scoped root-cause bugfixes + regression tests *(merge w/ build resolver on small apps)* |
| Ops *(opt)* | `devops-release-engineer` | `writer` | `balanced` | `docker-compose.yml`, CI, EAS/Tauri packaging |

## Sizing Guide
- **Small / local / CLI (4–6 roles)**: `foundation-tooling-engineer`, `feature/core-engineer` *(incl. UI/DB as needed, or split `design-system-engineer`)*, `qa-test-engineer`, `code-security-reviewer`, `error-recovery-debugger`.
- **Fullstack / mobile / multi-feature (6–9 roles)**: Add `design-system-engineer`, `database-persistence-engineer`, `backend-api-engineer`, `e2e-qa-engineer`, `visual-qa-auditor` *(if UI)*, and split `code-reviewer` / `security-reviewer` for `M2+`.
