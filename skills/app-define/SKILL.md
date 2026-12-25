---
name: app-define
description: Define product requirements and acceptance criteria in a PRD and spec, or draft a scoped feature brief.
---

# App Define (`docs/PRD.md` + `docs/SPEC.md`)

Follow the [interaction protocol](references/_shared-interaction-protocol.md).

**Owns**: vision, personas, archetype (`has_ui`, `has_backend`, persistence/auth/offline), 3-7 V1 capabilities, non-goals, constraints, success bar, logical entities, `BR-*`, Given/When/Then `FR-*`, access matrix, domain edge cases, `NFR-*`.
**Excludes**: tech stack and DDL (`app-architect`), screens (`app-architect`), visuals (`app-design`).

## Direct invocation and state

For direct invocation, follow [router setup](../app-workflow/SKILL.md#procedure) before running `appctl.mjs bootstrap` or `migrate`. Reuse current inputs and run `appctl.mjs check state` before transitioning.

## Procedure (full track)

1. **Intake (1 batch):** read any brief/README, `.agents/decisions.md`, existing `docs/PRD.md`/`docs/SPEC.md` (exists: ask refine vs replace). Audit what is already settled across: problem and core value; users, device, connectivity; archetype; V1 capabilities; non-goals; hard constraints; business rules (entities, lifecycle, formulas, cancel/undo); roles; edge cases; NFR targets (performance, security, a11y, locale/currency).
2. **Adaptive interview:** ask unsettled blocking product and business decisions one at a time, waiting for each answer. Log safe reversible defaults. Confirm consequential decisions explicitly.
3. **After the interview, audit scope, core flows, and domain rules, then draft both docs** using [prd-template.md](references/prd-template.md) then [spec-template.md](references/spec-template.md). 100% of PRD capabilities map to testable `FR-*` (no vague "fast"). Sequential IDs `FR-001`, `BR-001`, `NFR-001`. Mark inapplicable sections `N/A`. Create/update `.agents/workflow-state.json` (`project_name`, `track`, `app_archetype`, `has_ui`, `has_backend`) with `steps["app-define"].status = "in_progress"`.
4. **Scope gate (stop):** 5-8 lines: archetype, personas, V1 scope, non-goals, `FR/BR/NFR` counts, key assumptions logged. Ask approve/edit. On approval: `app-define` -> `done`, `gates.scope = true`, route to `app-architect`.

## Procedure (feature track)

1. Read `AGENTS.md` and `docs/SPEC.md`. Use the architecture section headers to locate constraints relevant to the proposed change. Read the affected stack or standards sections if the feature adds a new runtime, boundary, or verification need. Ask needed blocking questions one at a time, waiting for each answer.
2. Write `docs/changes/<NNN>-<slug>.md` from [feature-brief-template.md](references/feature-brief-template.md): problem, delta `FR-*` (Given/When/Then), affected surfaces and architecture decisions, new UI yes/no.
3. Set `active_change` to the brief path and `app-define` to `done` (drafted). For a new feature reset the old milestone and Plan approval, set `app-plan` to `pending` and set design to `pending` or `skipped` from this brief. Continue via the [router](../app-workflow/SKILL.md#procedure). Brief, design delta and plan are approved together. Back-sync the delta at milestone verification.

## Rules

- Never guess business rules that change money, data loss, or permissions; ask and wait for an answer.
- Each `FR-*` cites the PRD capability it serves; no tech terms in PRD unless a hard business constraint.
