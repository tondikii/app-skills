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

1. **Batch intake:** run `appctl inspect --json` (has `next_ids`, `id_counts`, `decisions`) and read brief/README + existing `PRD.md`/`SPEC.md` in parallel (if docs exist, ask refine vs replace).
2. **Smart-batched interview:** log safe defaults via `appctl decide --batch='[...]'`. Batch **1–4 independent** unsettled blocking decisions `(Recommended)` first; wait.
3. **Draft in parallel:** write `docs/PRD.md` ([prd-template.md](references/prd-template.md)) and `docs/SPEC.md` ([spec-template.md](references/spec-template.md)) in one turn (100% PRD→`FR-*`, mark inapplicable `N/A`). Run `appctl transition --project-name="<name>" --track=full --archetype=<arch> --has-ui=<bool> --has-backend=<bool> --step=app-define=in_progress`.
4. **Scope gate (stop):** 5–8 lines (archetype, personas, V1 scope, non-goals, `FR/BR/NFR` counts, assumptions). Ask approve/edit. On approval: `appctl transition --step=app-define=done --gate=scope=true` → `app-architect`.

## Feature Track

1. Run `appctl inspect --json` + read `AGENTS.md`, `docs/SPEC.md` (if any) in parallel (relevant `ARCHITECTURE.md` H2s only). Batch **1–4** blocking Qs; wait.
2. Write `docs/changes/<NNN>-<slug>.md` ([feature-brief-template.md](references/feature-brief-template.md)): `New UI?: yes|no`, delta `FR-*`, `## Non-goals`, `## Acceptance`.
3. Chain: `appctl check brief docs/changes/<NNN>-<slug>.md && appctl transition --track=feature --active-change=docs/changes/<NNN>-<slug>.md --active-milestone=null --step=app-define=done --step=app-prepare=pending --step=app-plan=pending --step=app-design=<pending|skipped> --reopen=plan` → [app-workflow](../app-workflow/SKILL.md#procedure).

## Hard Rules

- Never guess rules affecting money, data loss, or permissions — ask and wait.
- No tech terms in PRD unless a hard business constraint.
