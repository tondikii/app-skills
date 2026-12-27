---
name: app-architect
description: Use when selecting a tech stack, persistence seam, folder layout, code standards, security posture, or screen and API flow inventory for an app.
---

# App Architect (`docs/ARCHITECTURE.md` + `docs/FLOWS.md`)

Follow [interaction protocol](references/_shared-interaction-protocol.md) *(once/session)*.
*Direct invocation? Follow [state setup](../app-workflow/references/state-schema.md#direct-invocation).*

**Owns**: topology, stack, UI primitives, persistence seam, integrations, folders, boundaries, code standards, deploy, security, Wave 0 & CI, `ADR-*`, `SCR-*`, `FLW-*`, states, controls, E2E matrix.
**Excludes**: requirements (`app-define`), visual tokens (`app-design`). If `has_ui: false`, map CLI/API surfaces instead of screens.

## Procedure

1. **Batch inspect:** `appctl inspect --json` + `docs/PRD.md`, `docs/SPEC.md`, `folder-patterns.md`, [tech-stack-guide.md](references/tech-stack-guide.md) in parallel. Stop if `SPEC.md` missing; respect brownfield stacks.
2. **Baseline + batching:** open ONLY matching `stack-*.md` tables. Propose framework, DB, auth, deploy, repo shape, and create/edit pattern (if UI). Batch **1–4 independent** costly forks `(Recommended)` first; wait. Log defaults via `appctl decide --batch='[...]'`.
3. **Draft architecture and flows:** write `docs/ARCHITECTURE.md` ([architecture-template.md](references/architecture-template.md), matching `folder-patterns.md`, triggered [security-and-privacy.md](references/security-and-privacy.md)/[domain-edge-cases.md](references/domain-edge-cases.md)) and `docs/FLOWS.md` ([flows-template.md](references/flows-template.md)) in one turn. Record stack, layers, folders, boundaries, Wave 0 first; quote Mermaid `()`/`[]` labels; lock UI primitives (no raw `<select>`/`input[type=date]` without `ADR-*`); map 100% `FR-*` to surfaces & `FLW-*`.
4. **Code standard:** on greenfield run `node <app-architect-dir>/scripts/build-code-standard.mjs --layers=<csv> --project="<name>" --stack="<label>"`. Adapt rules, examples, exceptions and enforcement to the architecture using [code-standard-guide.md](references/code-standard-guide.md). On brownfield, preserve and link existing conventions/configs and flag drift. Reconcile the standard whenever architecture changes during review.
5. **Verify & transition:** Walk core journeys from requirement through boundary, failure/recovery, observable result and check. Run `node .agents/bin/appctl.mjs check flow-coverage && node .agents/bin/appctl.mjs check links && node .agents/bin/appctl.mjs transition --step=app-architect=done` -> [app-prepare](../app-prepare/SKILL.md).

## Hard Rules

- Simplest fitting repo shape. Never stop between ARCHITECTURE and FLOWS.

*Safety:* local writes only; never OS/global configs.
