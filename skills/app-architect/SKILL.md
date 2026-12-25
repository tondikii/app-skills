---
name: app-architect
description: Design how it is built. Locks stack, persistence, code standards, UI primitives, Wave 0 checks and CI, then maps flows in docs/ARCHITECTURE.md and docs/FLOWS.md without its own gate.
---

# App Architect (`docs/ARCHITECTURE.md` + `docs/FLOWS.md`)

Follow [interaction protocol](references/_shared-interaction-protocol.md) and [harness adapters](references/_shared-harness-adapters.md). Reply in the user's language. Architecture is reviewed at the existing Architecture+Design gate.

**Owns**: runtime diagrams, stack, UI primitive lock, persistence and Mock-to-Real seam, API/integrations, folder tree and import rules, cross-cutting standards, env/deploy, security, Wave 0 checks **including CI**, `ADR-*`; nav map, `SCR-*` inventory, `FLW-*` journeys, required states, complex controls, E2E matrix.
**Excludes**: scope and requirements (`app-define`), visual tokens (`app-design`). If `has_ui: false`, map CLI commands/endpoints instead of screens.

## Direct invocation and state

Before any state transition, find or copy the bundled [appctl helper](../app-workflow/scripts/appctl.mjs) to `.agents/bin/appctl.mjs`. For v1 run `migrate`; for a new project or incomplete v2 run `node .agents/bin/appctl.mjs bootstrap` and review provisional defaults against the [schema](../app-workflow/references/state-schema.md). Bootstrap preserves existing gate values. Do not treat malformed or unknown-version state as v1. Run `node .agents/bin/appctl.mjs check state` before every transition; resolve errors without inventing approvals. If Node is unavailable perform these checks manually and report it.

## Procedure

1. **Inspect in one batch:** `node .agents/bin/appctl.mjs status`, then read `docs/PRD.md` archetype section, `docs/SPEC.md`, [folder-patterns.md](references/folder-patterns.md) section 1, and run ONE manifest scan (`package.json`, `pnpm-workspace.yaml`, `pyproject.toml`, `go.mod`, `Cargo.toml`, `pubspec.yaml`, `composer.json`, `src-tauri/`). Stop if `SPEC.md` is missing. Respect an existing brownfield stack.
2. **Proposed Baseline + adaptive interview:** use [tech-stack-guide.md](references/tech-stack-guide.md) to extract constraints, shortlist complete combinations, and explain the deciding tradeoff and pending proof. Show stack, repo shape, persistence/sync, auth, deploy, and create/edit pattern (if UI). Ask only unlocked, costly-to-reverse forks (Recommended first). Wait for each answer before asking the next. Log only safe reversible defaults. Audit scope, journeys, and domain rules before drafting. Show the user the proposed framework, DB, auth and deploy target before locking them.
3. **Draft `docs/ARCHITECTURE.md`** from [architecture-template.md](references/architecture-template.md) and the matching folder pattern. Use [code-standard-guide.md](references/code-standard-guide.md) to map active file roles, boundary flows, and selected runtime profiles to project rules with scope and evidence, and [security-and-privacy.md](references/security-and-privacy.md) for threat model, hardening, privacy, migrations, and conditional AI-feature gates. Schedule compatibility proofs and shared enforcement in Wave 0 and CI, and feature-specific behavior checks in their dependent tasks. Mark unused sections `N/A - <reason>`. Quote Mermaid labels containing `()`/`[]`. Use accessible web controls (no raw `<select>`/date input). On mobile, native controls are allowed with an `ADR-*` reason.
4. **Draft `docs/FLOWS.md`** from [flows-template.md](references/flows-template.md). Map every `FR-*` to a surface (`SCR-*`) and a journey (`FLW-*`). For UI, include functional IA, required states, and complex controls to test open. For headless projects, use command or endpoint surfaces and document inputs, outputs, and errors. Add an E2E matrix for the observed behavior. Back-sync `SPEC.md` if a missing rule surfaces (log it).
5. Verify valid Mermaid, every `FR-*` covered, enforcement for every mandatory code standard, the UI primitive lock (if UI), and the Mock-to-Real seam (if persistent). Set `app-architect` -> `done` and follow the [workflow preparation route](../app-workflow/SKILL.md#procedure) before design or headless planning.

## Rules

- Prefer the simplest repo shape that fits the archetype.
- Never stop for confirmation between ARCHITECTURE and FLOWS.
