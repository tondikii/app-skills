---
name: app-architecture
description: >-
  Step 3 of the app workflow. Use after docs/SPEC.md is ready (even from a
  minimal prompt like "design architecture" or "continue") to lock the adaptive
  system architecture, Mermaid topology/lifecycle/ERD diagrams, tech stack, UI
  primitive layer, database & migration strategy, Mock-to-Real repository
  contract, stack-adapted folder structure, DRY/engineering standards,
  deployment constraints, Wave 0 tooling, and ADRs in docs/ARCHITECTURE.md.
---

# App System & Codebase Architecture

Translate `docs/PRD.md` and `docs/SPEC.md` into an authoritative, diagram-backed `docs/ARCHITECTURE.md` governing **runtime architecture** (topology, data/request flows, physical ERD, API/storage/integration contracts, deployment) and **codebase engineering standards** (stack-adapted folders, import boundaries, accessible UI primitives, DRY reuse, cross-cutting conventions, mechanical Wave 0 tooling).

## Scope Boundaries

- **Owns**: System & runtime Mermaid diagrams, tech stack & UI primitive lock, physical DB/local-DB schema + migrations/seeds + Mock→Real repository interfaces, API/realtime/jobs/integration/media contracts, stack-adapted folder tree & unidirectional import rules, DRY/cross-cutting standards, env/local-dev/deployment constraints, security/caching/observability, testing pyramid & Wave 0 CLI commands, `ADR-*`.
- **Excludes**: Product scope (`docs/PRD.md`), requirement definitions (`docs/SPEC.md`), screen inventories & user journeys (`docs/FLOWS.md`), visual tokens & detailed control anatomy (`docs/DESIGN.md`). Keep all diagrams strictly at the **system, runtime, request, data, auth, and sync** level.

## Interaction & Hard-Stop Rules

- **Gap-Sensitive & Minimal-Prompt Friendly**: Works from *"lanjut arsitektur"*. Never silently lock the framework, DB engine, sync approach, UI primitive layer, repo shape, auth mechanism, external vendor adapters, or deployment target without user confirmation (skip ONLY on explicit user fast-track).
- **Harness-Optimal UX**: Present a concise archetype-matched **Proposed Baseline** first, then ask unlocked architectural trade-offs using the harness's native interactive question tool (e.g., `ask_question`, `AskUserQuestion`) with brief "why it matters" context and `(Recommended)` first (or numbered `a/b/c` markdown + quick-reply hint if no interactive tool exists).
- **Strict Hard Stop**: Whenever asking questions or presenting a draft for review, **stop immediately**—do NOT write `docs/ARCHITECTURE.md` or advance in the same turn.
- **State Discipline**: Keep `steps["app-architecture"].status = "in_progress"` until explicit user approval; mark `"done"` only after approval.

## Procedure

### Step 1 — Prerequisites, Repo Detection & Archetype Audit

1. Read `docs/PRD.md` (Section 3 Archetype) and `docs/SPEC.md` (entities, `FR-*`, `BR-*`, `NFR-*`, integrations). If `docs/SPEC.md` is missing, stop and recommend `app-spec` first.
2. Inspect the workspace for existing manifests (`package.json`, `pnpm-workspace.yaml`, `turbo.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`, `pubspec.yaml`, `composer.json`, `src-tauri/`, etc.) to respect brownfield constraints unless a migration is approved.
3. Read [folder-patterns.md](./references/folder-patterns.md) Section 1 (Decision Matrix) to select the simplest repo shape & ceremony matching the app's archetype—never invent a backend, queue, or monorepo when unneeded.
4. Identify every unlocked high-impact architectural decision across:
   - **Stack & Repo Shape**: Language, framework(s), Single Repo vs. JS/TS Monorepo vs. Polyglot Monorepo.
   - **Persistence & Sync** *(if persistent)*: Remote DB vs. local SQLite/IndexedDB/Drift, ORM/migration tool, offline sync/conflict strategy (if offline-first).
   - **UI Primitive Layer** *(if `has_ui: true`)*: Accessible headless/primitive foundation (Web: Radix/Base UI/React Aria + shadcn + vetted date picker; RN/Expo: RN Reusables + `@gorhom/bottom-sheet`; Flutter: Material 3/Cupertino overlays) to guarantee zero raw `<select>`/`<input type="date">`/`alert()` fallbacks.
   - **Backend, Auth, Integrations & Storage** *(only if applicable)*: API style (REST/tRPC/GraphQL), auth provider/transport, third-party vendor adapters, media storage.
   - **Deployment & Runtime Constraints**: Hosting/distribution target (managed cloud, self-hosted VPS, static/PWA, App Store/Play Store, Tauri/Electron) that constrains runtime code.

### Step 2 — Adaptive Architectural Grilling (Gate 1 — HARD STOP)

1. Present a tight **Proposed Baseline** (repo shape, stack, DB/sync, UI primitives, deploy target) grounded in `PRD.md` + `SPEC.md` + existing repo files.
2. Ask **3–5 unlocked architectural trade-offs per round** across **1–3 rounds** via Harness-Optimal UX—never re-ask choices already locked by `PRD.md` or an existing codebase, and never bundle distinct choices into one *"Use all defaults?"* prompt.
3. Set `steps["app-architecture"].status = "in_progress"`, present Round 1, and **HARD STOP**.
4. **Second-Order Follow-Ups**: After each reply, check if choices introduce critical downstream constraints (e.g., choosing *self-hosted VPS* → TLS/reverse proxy/backup expectations; choosing *offline-first sync* → conflict policy; choosing *polyglot backend* → OpenAPI/Proto codegen contract). Run a concise follow-up round and **HARD STOP** if high-impact ambiguity remains. If a technical constraint alters `SPEC.md`/`PRD.md`, confirm and back-sync upstream docs.

### Step 3 — Draft `docs/ARCHITECTURE.md`

1. Read [architecture-template.md](./references/architecture-template.md) and the exact matching section(s) of [folder-patterns.md](./references/folder-patterns.md).
2. Populate `docs/ARCHITECTURE.md` completely while marking truly unused sections concisely `N/A — <reason from PRD archetype>`:
   - **Mermaid Diagrams** (always quote labels with special characters like `()` or `[]`): System Topology (`flowchart`), Runtime/Request Lifecycle (`flowchart`), Physical `erDiagram` (if persistent), and conditional `sequenceDiagram` (if auth/sync/webhooks/realtime/jobs exist).
   - **Persistence & Swappable Repository Seam**: Physical tables/indexes/constraints/delete rules, transactions/WAL/N+1 rules, forward-only migrations & deterministic seed data, plus typed domain repository interfaces with **M1 Mock adapter → M2+ Real adapter**.
   - **Stack-Adapted Folder Tree & Import Boundaries**: Emit **ONLY** the tree matching the chosen stack/repo shape (verify disjoint parallel subagent ownership seams and call out framework traps like thin Next.js/Expo `app/` routes).
   - **DRY, UI Primitive Lock & Cross-Cutting Standards**: Inspect-Before-Write + Rule of Two, single-source schemas (or OpenAPI/Proto codegen), banned raw native controls (if `has_ui`), locked IDs/UTC timestamps/money precision/nullability/errors/structured logging.
   - **Env/Local-Dev/Deploy, Security/Caching/Observability, Testing Pyramid, Wave 0 CLI Commands & `ADR-*`**.
3. Keep `steps["app-architecture"].status = "in_progress"`.

### Step 4 — Review Gate (Gate 2 — HARD STOP) & Handoff

1. Summarize the locked stack, deployment topology, diagrams, DB entities, folder shape, key cross-cutting conventions, and Wave 0 commands; ask for approval or edits via Harness-Optimal UX. **HARD STOP.**
2. **After explicit approval**:
   - Verify: valid Mermaid diagrams, stack-matched folder tree with disjoint ownership seams, UI primitive lock (if `has_ui`), Mock→Real repository seam (if persistent), exact Wave 0 commands, `ADR-*` recorded, zero user-flow/visual-token leaks, `.agents/workflow-state.json` updated to `steps["app-architecture"].status = "done"`.
   - Recommend proceeding to **`app-flows`** (`docs/FLOWS.md`).
