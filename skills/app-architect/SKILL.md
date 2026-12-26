---
name: app-architect
description: Use when selecting a tech stack, persistence seam, folder layout, code standards, security posture, or screen and API flow inventory for an app.
---

# App Architect (`docs/ARCHITECTURE.md` + `docs/FLOWS.md`)

Follow [interaction protocol](references/_shared-interaction-protocol.md) *(read once/session)*. Reviewed at the Architecture+Design gate.
*Direct invocation without router? Follow [state setup](../app-workflow/references/state-schema.md#direct-invocation).*

**Owns**: topology, stack, UI primitives, persistence seam, integrations, folders, boundaries, code standards, deploy, security, Wave 0 & CI, `ADR-*`, `SCR-*`, `FLW-*`, states, controls, E2E matrix.
**Excludes**: requirements (`app-define`), visual tokens (`app-design`). If `has_ui: false`, map CLI/API surfaces instead of screens.

## Procedure

1. **Batch inspect:** run `appctl inspect --json` and read `docs/PRD.md`, `docs/SPEC.md`, `folder-patterns.md`, and [tech-stack-guide.md](references/tech-stack-guide.md) in parallel. Stop if `SPEC.md` is missing; respect brownfield stacks.
2. **Baseline + smart batching:** open ONLY matching `stack-*.md` tables. Present framework, DB, auth, deploy, repo shape, and create/edit pattern (if UI). Batch **1–4 independent** unlocked costly-to-reverse forks per turn `(Recommended)` first and wait. Log safe defaults in one `appctl decide --batch='[...]'`.
3. **Draft architecture and flows:** write `docs/ARCHITECTURE.md` ([architecture-template.md](references/architecture-template.md), matching `folder-patterns.md` section, triggered [security-and-privacy.md](references/security-and-privacy.md) / [domain-edge-cases.md](references/domain-edge-cases.md) sections) and `docs/FLOWS.md` ([flows-template.md](references/flows-template.md)) in the same turn. Record stack, active layers, folders, import boundaries and Wave 0 first. Quote Mermaid labels containing `()`/`[]`, lock accessible UI primitives (no raw `<select>`/`input[type=date]` without `ADR-*`), and map 100% of `FR-*` to surfaces and `FLW-*`.
4. **Code standard:** select layers and stack from architecture. On greenfield run `node <app-architect-dir>/scripts/build-code-standard.mjs --layers=<csv> --project="<name>" --stack="<label>"`. Adapt rules, examples, exceptions and enforcement to the architecture using [code-standard-guide.md](references/code-standard-guide.md). On brownfield, preserve conventions and configs, link them and flag drift. Reconcile the standard whenever architecture changes during review.
5. **Verify & transition:** reconcile architecture and standard; run `node .agents/bin/appctl.mjs check flow-coverage && node .agents/bin/appctl.mjs check links && node .agents/bin/appctl.mjs transition --step=app-architect=done`, then route to [app-prepare](../app-prepare/SKILL.md).

## Hard Rules

- Use the simplest fitting repo shape. Never stop for confirmation between ARCHITECTURE and FLOWS.

*Safety:* local writes only; never OS/global configs.
