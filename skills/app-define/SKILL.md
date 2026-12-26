---
name: app-define
description: Use when defining product scope, personas, business rules, or testable acceptance criteria in PRD/SPEC docs, or scoping a brownfield feature brief.
---

# App Define (`docs/PRD.md` + `docs/SPEC.md`)

Follow [interaction protocol](references/_shared-interaction-protocol.md) *(read once/session)*.
*Direct invocation without router? Follow [state setup](../app-workflow/references/state-schema.md#direct-invocation).*

**Owns**: vision, personas, archetype (`has_ui`, `has_backend`, persistence/auth/offline), 3–7 V1 capabilities, non-goals, constraints, entities, `BR-*`, Given/When/Then `FR-*`, access matrix, edge cases, `NFR-*`.
**Excludes**: tech stack/DDL (`app-architect`), screens (`app-architect`), visuals (`app-design`).

## Full Track

1. **Batch intake:** run `appctl inspect --json` and `appctl next-ids`, and read any brief/README, `.agents/decisions.md`, and existing `docs/PRD.md`/`docs/SPEC.md` in parallel (if docs exist, ask refine vs replace).
2. **Adaptive interview:** ask unsettled blocking product/business decisions one at a time, waiting for each answer. Log safe reversible defaults via `appctl decide`.
3. **Draft both docs:** audit scope/rules, then write `docs/PRD.md` from [prd-template.md](references/prd-template.md) and `docs/SPEC.md` from [spec-template.md](references/spec-template.md). Map 100% of PRD capabilities to testable `FR-*` with sequential IDs; mark inapplicable sections `N/A`. Run `appctl transition --project-name="<name>" --track=full --archetype=<arch> --has-ui=<bool> --has-backend=<bool> --step=app-define=in_progress`.
4. **Scope gate (stop):** 5–8 lines (archetype, personas, V1 scope, non-goals, `FR/BR/NFR` counts, logged assumptions). Ask approve/edit. On approval: `appctl transition --step=app-define=done --gate=scope=true` and route to `app-architect`.

## Feature Track

1. Read `AGENTS.md`, `docs/SPEC.md` (if exists), and run `appctl inspect --json` + `appctl next-ids` (jump to relevant `docs/ARCHITECTURE.md` H2s only). Ask needed blocking questions one at a time.
2. Write `docs/changes/<NNN>-<slug>.md` from [feature-brief-template.md](references/feature-brief-template.md) with `New UI?: yes|no`, delta `FR-*`, `## Non-goals`, and `## Acceptance`. Verify with `appctl check brief docs/changes/<NNN>-<slug>.md`.
3. Run `appctl transition --track=feature --active-change=docs/changes/<NNN>-<slug>.md --active-milestone=null --step=app-define=done --step=app-prepare=pending --step=app-plan=pending --step=app-design=<pending|skipped> --reopen=plan` and route via [app-workflow](../app-workflow/SKILL.md#procedure).

## Hard Rules

- Never guess rules affecting money, data loss, or permissions — ask and wait.
- No tech terms in PRD unless a hard business constraint.
