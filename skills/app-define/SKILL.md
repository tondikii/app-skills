---
name: app-define
description: Use when defining product scope, personas, business rules, or testable acceptance criteria in PRD/SPEC docs, or scoping a brownfield feature brief.
---

# App Define (`docs/PRD.md` + `docs/SPEC.md`)

Follow [interaction protocol](references/_shared-interaction-protocol.md) *(once/session)*.
*Direct invocation? Follow [state setup](../app-workflow/references/state-schema.md#direct-invocation).*

**Owns**: vision, personas, archetype (`has_ui`, `has_backend`, persistence/auth/offline), 3–7 V1 capabilities, non-goals, constraints, entities, `BR-*`, Given/When/Then `FR-*`, access matrix, edge cases, `NFR-*`.
**Excludes**: tech stack/DDL (`app-architect`), screens (`app-architect`), visuals (`app-design`).

## Full Track

1. **Batch intake:** `appctl inspect --json` (`next_ids`, `id_counts`, `decisions`) + brief/README + existing `PRD.md`/`SPEC.md` in parallel (if existing, ask refine vs replace).
2. **Interview:** log safe defaults via `appctl decide --batch='[...]'`; batch **1–4 independent** blocking decisions `(Recommended)` first and wait.
3. **Draft in parallel:** write `docs/PRD.md` ([prd-template.md](references/prd-template.md)) and `docs/SPEC.md` ([spec-template.md](references/spec-template.md)) in one turn (100% PRD→`FR-*`, mark unused `N/A`). Run `appctl transition --project-name="<name>" --track=full --archetype=<arch> --has-ui=<bool> --has-backend=<bool> --step=app-define=in_progress`.
4. **Scope gate (stop):** Trace V1 capabilities to observable SPEC acceptance and resolve material scope gaps. Summarize archetype, scope, exclusions and assumptions. Ask approve/edit. On approval: `appctl transition --step=app-define=done --gate=scope=true` -> `app-architect`.

## Feature Track

1. `appctl inspect --json` + `AGENTS.md`, `docs/SPEC.md` (if any) + relevant `ARCHITECTURE.md` H2s in parallel. Batch **1–4** blocking Qs; wait.
2. Write `docs/changes/<NNN>-<slug>.md` ([feature-brief-template.md](references/feature-brief-template.md)): `New UI?: yes|no`, delta `FR-*`, affected IDs, repo constraints, exclusions and observable acceptance.
3. Chain: `appctl check brief docs/changes/<NNN>-<slug>.md && appctl transition --track=feature --active-change=docs/changes/<NNN>-<slug>.md --active-milestone=null --step=app-define=done --step=app-prepare=pending --step=app-plan=pending --step=app-design=<pending|skipped> --reopen=plan` -> [app-workflow](../app-workflow/SKILL.md#procedure).

## Hard Rules

- Never guess rules affecting money, data loss, or permissions — ask and wait.
- No tech terms in PRD unless a hard business constraint.
