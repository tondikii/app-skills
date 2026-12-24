---
name: app-define
description: Define what to build. Runs one short interview, then writes docs/PRD.md and docs/SPEC.md (or a feature brief in the feature track) and stops at the Scope gate.
---

# App Define (`docs/PRD.md` + `docs/SPEC.md`)

Follow [interaction protocol](references/_shared-interaction-protocol.md) and [harness adapters](references/_shared-harness-adapters.md). Reply in the user's language. Quota: <= 6 questions (feature track <= 4).

**Owns**: vision, personas, archetype (`has_ui`, `has_backend`, persistence/auth/offline), 3-7 V1 capabilities, non-goals, constraints, success bar, logical entities, `BR-*`, Given/When/Then `FR-*`, access matrix, domain edge cases, `NFR-*`.
**Excludes**: tech stack and DDL (`app-architect`), screens (`app-architect`), visuals (`app-design`).

## Procedure (full track)

1. **Intake (1 batch):** read any brief/README, `.agents/decisions.md`, existing `docs/PRD.md`/`docs/SPEC.md` (exists: ask refine vs replace). Audit what is already settled across: problem and core value; users, device, connectivity; archetype; V1 capabilities; non-goals; hard constraints; business rules (entities, lifecycle, formulas, cancel/undo); roles; edge cases; NFR targets (performance, security, a11y, locale/currency).
2. **One interview** covering product AND critical business rules, only unsettled blocking forks, within quota. Blank idea: one plain-text question about what app, for whom, main pain. Everything else: take the recommendation and log it via `appctl decide`.
3. **Draft both docs in the same turn** using [prd-template.md](references/prd-template.md) then [spec-template.md](references/spec-template.md). 100% of PRD capabilities map to testable `FR-*` (no vague "fast"). Sequential IDs `FR-001`, `BR-001`, `NFR-001`. Mark inapplicable sections `N/A`. Create/update `.agents/workflow-state.json` (`project_name`, `track`, `app_archetype`, `has_ui`, `has_backend`) with `steps["app-define"].status = "in_progress"`.
4. **Scope gate (stop):** 5-8 lines: archetype, personas, V1 scope, non-goals, `FR/BR/NFR` counts, key assumptions logged. Ask approve/edit. On approval: `app-define` -> `done`, `gates.scope = true`, route to `app-architect`.

## Procedure (feature track)

1. Read `AGENTS.md`, `docs/SPEC.md`, `docs/ARCHITECTURE.md` section headers only. Ask <= 4 blocking questions.
2. Write `docs/changes/<NNN>-<slug>.md` from [feature-brief-template.md](references/feature-brief-template.md): problem, delta `FR-*` (Given/When/Then), impact on `SCR-*`/ADR, new UI yes/no.
3. **Continue without a separate gate:** the feature track merges Brief + Plan into **1 approval gate** at `app-plan`. Set `app-define` -> `done` (drafted) and route to `app-design` (delta) only if `New UI? yes`, else straight to `app-plan`. `SPEC.md` is back-synced when the milestone is verified.

## Rules

- Never guess business rules that change money, data loss, or permissions; ask or log with risk.
- Each `FR-*` cites the PRD capability it serves; no tech terms in PRD unless a hard business constraint.
