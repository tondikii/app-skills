---
name: app-architect
description: Use when selecting a tech stack, persistence seam, folder layout, code standards, security posture, or screen and API flow inventory for an app.
---

# App Architect (`docs/ARCHITECTURE.md` + `docs/FLOWS.md`)

Follow [interaction protocol](references/_shared-interaction-protocol.md) *(read once/session)*. Reviewed at the Architecture+Design gate.
*Direct invocation without router? Follow [state setup](../app-workflow/references/state-schema.md#direct-invocation).*

**Owns**: topology diagrams, stack, UI primitive lock, persistence/Mock-to-Real seam, API/integrations, folder tree, import boundaries, code standards, env/deploy, security, Wave 0 checks & CI, `ADR-*`, `SCR-*` inventory, `FLW-*` journeys, states, complex controls, E2E matrix.
**Excludes**: requirements (`app-define`), visual tokens (`app-design`). If `has_ui: false`, map CLI/API surfaces instead of screens.

## Procedure

1. **Batch inspect:** run `appctl inspect --json` and `appctl next-ids`, and read `docs/PRD.md`, `docs/SPEC.md`, and the decision matrix of [folder-patterns.md](references/folder-patterns.md) in parallel. Stop if `SPEC.md` is missing; respect brownfield stacks.
2. **Baseline + interview:** apply [tech-stack-guide.md](references/tech-stack-guide.md) (open ONLY matching `stack-*.md` tables). Present framework, DB, auth, deploy, repo shape, and create/edit pattern (if UI). Ask only unlocked, costly-to-reverse forks one at a time `(Recommended)` first and wait. Log safe reversible defaults.
3. **Draft `docs/ARCHITECTURE.md`** from [architecture-template.md](references/architecture-template.md) and only the matching section of `folder-patterns.md`.
   - Load [code-standard-guide.md](references/code-standard-guide.md) + active modules; emit `docs/CODE_STANDARD.md` (greenfield) or link existing docs (brownfield).
   - Load [security-and-privacy.md](references/security-and-privacy.md) sections triggered by your stack.
   - Load [domain-edge-cases.md](references/domain-edge-cases.md) only if PWA/offline, email, billing, or i18n is scoped.
   - Quote Mermaid labels containing `()`/`[]`. Lock accessible web UI primitives (no raw `<select>`/`input[type=date]` without `ADR-*`). Schedule compatibility proofs + shared checks in Wave 0 & CI.
4. **Draft `docs/FLOWS.md`** from [flows-template.md](references/flows-template.md). Map every `FR-*` to a surface (`SCR-*` or endpoint/CLI) and journey (`FLW-*`), required states, complex controls, and E2E matrix. Back-sync missing rules to `SPEC.md` (log decision).
5. **Verify & transition:** verify valid Mermaid, 100% `FR-*` coverage, standards enforcement, UI primitive lock, and Mock-to-Real seam. Run `appctl transition --step=app-architect=done` and route to [app-prepare](../app-prepare/SKILL.md).

## Hard Rules

- Simplest repo shape that fits the archetype. Never stop for confirmation between ARCHITECTURE and FLOWS.
