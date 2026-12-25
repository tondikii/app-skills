---
name: app-architect
description: Design how it is built. Locks stack, persistence, UI primitives, Wave 0 checks and CI, then maps screens and journeys, writing docs/ARCHITECTURE.md and docs/FLOWS.md without its own gate.
---

# App Architect (`docs/ARCHITECTURE.md` + `docs/FLOWS.md`)

Follow [interaction protocol](references/_shared-interaction-protocol.md) and [harness adapters](references/_shared-harness-adapters.md). Reply in the user's language. **No gate of its own**: finish and continue straight to `app-design` (or `app-plan` if `has_ui: false`); approval is merged into the Architecture+Design gate.

**Owns**: runtime diagrams, stack, UI primitive lock, persistence and Mock-to-Real seam, API/integrations, folder tree and import rules, cross-cutting standards, env/deploy, security, Wave 0 checks **including CI**, `ADR-*`; nav map, `SCR-*` inventory, `FLW-*` journeys, required states, complex controls, E2E matrix.
**Excludes**: scope and requirements (`app-define`), visual tokens (`app-design`). If `has_ui: false`, map CLI commands/endpoints instead of screens.

## Direct invocation and state

Before any state transition, find or copy the bundled [appctl helper](../app-workflow/scripts/appctl.mjs) to `.agents/bin/appctl.mjs`. For v1 run `migrate`; for a new project or incomplete v2 run `node .agents/bin/appctl.mjs bootstrap` and review provisional defaults against the [schema](../app-workflow/references/state-schema.md). Bootstrap preserves existing gate values. Do not treat malformed or unknown-version state as v1. Run `node .agents/bin/appctl.mjs check state` before every transition; resolve errors without inventing approvals. If Node is unavailable perform these checks manually and report it.

## Procedure

1. **Inspect in one batch:** `node .agents/bin/appctl.mjs status`, then read `docs/PRD.md` archetype section, `docs/SPEC.md`, [folder-patterns.md](references/folder-patterns.md) section 1, and run ONE manifest scan (`package.json`, `pnpm-workspace.yaml`, `pyproject.toml`, `go.mod`, `Cargo.toml`, `pubspec.yaml`, `composer.json`, `src-tauri/`). Stop if `SPEC.md` is missing. Respect an existing brownfield stack.
2. **Proposed Baseline + adaptive interview:** show a tight baseline (stack, repo shape, persistence/sync, auth, deploy, create/edit pattern page vs drawer vs modal). Ask only unlocked, costly-to-reverse forks (Recommended first). Wait for each answer before asking the next. Log only safe reversible defaults. Audit scope, journeys, and domain rules before drafting. Do not lock a framework, DB, auth or deploy target the user has not seen.
3. **Draft `docs/ARCHITECTURE.md`** from [architecture-template.md](references/architecture-template.md) plus ONLY the matching part of folder-patterns. Mark unused sections `N/A - <reason>`. Quote Mermaid labels containing `()`/`[]`. Wave 0 MUST list typecheck, lint, test, build and a `.github/workflows/ci.yml` (see app-plan CI templates). Controls rule: on web use accessible primitives (no raw `<select>`/date input); on mobile native controls are allowed with an `ADR-*` reason.
4. **Draft `docs/FLOWS.md`** from [flows-template.md](references/flows-template.md): 100% of `FR-*` mapped to `SCR-*` and `FLW-*`, functional IA only (no colors/CSS), user-observable steps, required states (empty/loading/error/filtered-empty), complex controls to be tested open, E2E matrix. Back-sync `SPEC.md` if a missing rule surfaces (log it).
5. Verify: valid Mermaid, every `FR-*` covered, UI primitive lock present (if UI), Mock-to-Real seam (if persistent). Set `app-architect` -> `done` (drafts complete; the user approves it later at the Architecture+Design gate, recorded in `gates`). Hand off to `app-design`.

## Rules

- Prefer the simplest repo shape that fits the archetype.
- Thin framework route files; domain logic in shared layers.
- Never stop for confirmation between ARCHITECTURE and FLOWS.
