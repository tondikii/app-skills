---
name: app-agents-md
description: >-
  Use after docs/tasks/INDEX.md is ready (final compilation of the setup phase)
  or when refreshing project instructions to synthesize all Phase A blueprints,
  curated skills, specialist subagent roster, non-negotiable codebase/DRY/UI/
  security guardrails, milestone roadmap, and exact verification commands into a
  lean, authoritative root AGENTS.md (plus optional scoped monorepo AGENTS.md
  and tiny CLAUDE.md pointer). Trigger when generating or updating AGENTS.md or
  proceeding to step 10 of the workflow.
---

# App Root `AGENTS.md` Synthesis & Guardrail Compilation

Compile every artifact created in Phases A and B into a crisp, authoritative, context-efficient root **`AGENTS.md`** (and lean scoped `AGENTS.md` files for multi-stack monorepos when warranted) that serves as the operating command center for every AI coding session, orchestrator, and subagent.

> **Core Principle (High Signal, Zero Bloat — Even With 25+ Skills & 15+ Subagents)**: Because `AGENTS.md` is loaded into the context window on **every session**, treat it as an **Index + Hard Guardrails + Exact Commands** document (~100–200 lines target)—NEVER copy-paste full PRDs, DB schemas, design token tables, verbose skill tables, or full subagent prompts into it. Point agents to the exact SSOT files for deep detail.

## Scope & SSOT Boundaries

- **Owns**:
  - Root `AGENTS.md` (project snapshot, SSOT doc map, non-negotiable engineering/DRY/UI/security/live-docs guardrails, compact domain-grouped skills index, subagent delegation summary, milestone workflow & verified CLI commands, escalation & doc-sync rules)
  - Optional ultra-lean (~20–35 line) scoped `apps/<app>/AGENTS.md` files ONLY in multi-stack / polyglot monorepos (e.g., separate Next.js web + Python/Go API + Flutter mobile) so each runtime's subagents get local commands/traps without polluting root context
  - Optional tiny 3-line root pointer file (`CLAUDE.md` / `GEMINI.md` redirecting to `AGENTS.md`) ONLY if requested for harness compatibility—never duplicate instructions across root files
- **Does NOT own**:
  - Detailed specs, architecture prose, design tokens, skill bodies, subagent full prompts, or task lists (those remain strictly in `docs/` and `.agents/`)

## Prerequisites

1. Verify all prior setup artifacts exist on disk:
   - `docs/PRD.md`, `docs/SPEC.md`, `docs/ARCHITECTURE.md`, `docs/FLOWS.md`
   - `docs/DESIGN.md` *(if `has_ui: true`)* and `docs/design/design-manifest.json` *(if `has_figcraft: true`)*
   - `.agents/skills-manifest.json` and `.agents/subagents/ROSTER.md`
   - `docs/tasks/INDEX.md` and `docs/tasks/M*.md`
   - `.agents/workflow-state.json`
2. If any required upstream artifact is missing, stop and recommend completing that step first so `AGENTS.md` has zero broken links or placeholder guesses.
3. **Refresh / Update Mode**: If root `AGENTS.md` already exists, inspect it first and preserve any custom team/user rules (e.g., under a `## Project-Specific Notes` section) while re-syncing all generated sections accurately.

## Step-by-Step Procedure

Read [agents-md-template.md](./references/agents-md-template.md) before authoring.

### Step 1 — Extract Concrete Project Facts (Zero Placeholders)

Pull exact verified facts from the repository's completed artifacts:
1. **Identity & Archetype**: Project name, 1-sentence purpose, `app_archetype`, `has_ui`, `has_backend`, `has_figcraft`, repo shape (single vs. monorepo), and locked stack summary from `docs/PRD.md` & `docs/ARCHITECTURE.md`.
2. **Exact Active Paths**: Only include links to docs/directories that actually exist (omit `docs/design/` if `has_figcraft: false`; omit backend/DB rules if `has_backend: false` / stateless).
3. **Hard Guardrails Distilled (All 8 Pillars)**:
   - Canonical folder tree top-level summary & unidirectional import direction from `docs/ARCHITECTURE.md`
   - **DRY — Inspect & Reuse Before Write** + **Rule of Two** + Single-source schemas (or OpenAPI/Proto codegen in polyglot monorepos)
   - **Proper UI Controls Ban** *(if `has_ui: true`)*: locked `components/ui/*` primitives, zero raw `<select>`/`<input type="date">`/`alert()`, dark-mode surface elevation, and FigCraft visual parity check *(if `has_figcraft: true`)*
   - **Cross-Cutting Conventions**: locked IDs, UTC timestamps, money precision, zero silent `catch {}`, structured logging
   - **Mock-to-Real Repository Seam** *(if persistent)*: zero hardcoded mock arrays inside UI components
   - **Live Docs Over Guessing**: use `context7` (`ctx7`) for unfamiliar or version-sensitive library APIs—never guess deprecated signatures
   - **Zero Shortcut Hacks**: forbid `// @ts-ignore`, unchecked `any`, skipped tests, or disabled lint rules
   - **Security & Git Hygiene**: never commit secrets or `.env` files, keep atomic task-scoped commits, never run destructive git/DB actions (`reset --hard`, `DROP TABLE`, `push --force`) without explicit user approval
4. **Scale-Safe Skills & Subagents Indexes**:
   - **Skills Index**: Group active skills compactly by domain (e.g., *Core/Universal*, *UI & Design*, *Data & Backend*, *QA & Review*) in 4–8 crisp lines pointing to `.agents/skills-manifest.json`—so even 25+ curated skills never bloat `AGENTS.md`.
   - **Subagent Roster Summary**: Compact table (or pillar-grouped table if >12 roles) showing `Role | Mode | Owned Scope | Parallel Rule` pointing to `.agents/subagents/ROSTER.md` & `.agents/subagents/<role>.md`.
5. **Verified Commands & Package Manager Check**:
   - Pull exact CLI commands from `docs/ARCHITECTURE.md` §11.2 & `docs/tasks/M1-*.md` (`dev`, `typecheck`, `lint`, `format:check`, `test:unit`, `test:integration`, `test:e2e`, `build`, plus `db:migrate`/`db:seed` if applicable).
   - If manifest files already exist on disk (`package.json`, `Makefile`, `pyproject.toml`, `pubspec.yaml`, `Cargo.toml`), cross-verify the exact package manager (`pnpm`/`npm`/`bun`/`uv`/`cargo`) and script names so zero broken commands are emitted.

### Step 2 — Confirm Optional Harness Pointers & Draft Root `AGENTS.md`

1. Set `steps["app-agents-md"].status = "in_progress"` in `.agents/workflow-state.json`.
2. Write root `AGENTS.md` cleanly following [agents-md-template.md](./references/agents-md-template.md), keeping it crisp (**target ~100–200 lines**; never exceed ~250 lines).
3. **Monorepo Scoped `AGENTS.md`** *(ONLY if multi-stack / polyglot monorepo in `docs/ARCHITECTURE.md`)*: generate ultra-lean (~20–35 line) `apps/<app>/AGENTS.md` files containing ONLY that sub-app's stack-specific commands, local directory traps (e.g., Next.js/Expo `app/` thin routes, FastAPI service boundaries), and pointer back to root `AGENTS.md`.
4. Do NOT silently create extra root pointer files (`CLAUDE.md` / `GEMINI.md`); ask the user in Step 3 whether they want a 3-line pointer file added.

### Step 3 — Link, Drift & Accuracy Audit, Review Gate (HARD STOP) & State Update

1. Verify **every single file path** referenced in `AGENTS.md` actually exists on disk.
2. Verify zero placeholder tokens (`<...>`, `TBD`, `TODO`) remain anywhere.
3. Verify zero contradictions exist across `AGENTS.md`, `docs/ARCHITECTURE.md`, `docs/DESIGN.md`, `.agents/skills-manifest.json`, `.agents/subagents/ROSTER.md`, and `docs/tasks/INDEX.md`.
4. Keep `steps["app-agents-md"].status = "in_progress"`, present a concise summary of `AGENTS.md` (and any scoped monorepo files), ask whether to add an optional 3-line `CLAUDE.md` / `GEMINI.md` pointer, and **HARD STOP — END YOUR TURN** for user review.
5. **On the next turn, only after explicit user approval** (creating any requested 3-line pointer file if asked), update `.agents/workflow-state.json` setting `steps["app-agents-md"].status = "done"` and deliver the Next Step Handoff below.

## Exit Criteria (Verification Checklist)

Before marking `app-agents-md: done`, verify:
- [ ] Root `AGENTS.md` exists, follows [agents-md-template.md](./references/agents-md-template.md), and stays lean & scannable (~100–200 lines target; skills grouped compactly by domain even at 25+ skills).
- [ ] Every referenced file path (`docs/*`, `.agents/skills/*`, `.agents/subagents/*`, `docs/tasks/*`) exists on disk with zero dead links or placeholders.
- [ ] All non-negotiable guardrails are distilled cleanly: architecture/import boundaries, DRY Reuse-Before-Write, proper UI controls (if UI), Mock→Real seam (if persistent), live docs via `context7`, zero shortcut hacks, and security/git hygiene.
- [ ] Exact CLI commands and package manager match `docs/ARCHITECTURE.md` (and existing repo manifests if present).
- [ ] If multi-stack monorepo, scoped `apps/*/AGENTS.md` files are ultra-lean with zero root-rule duplication; any optional `CLAUDE.md` is strictly a 3-line pointer.
- [ ] The user explicitly reviewed and approved `AGENTS.md`, and `.agents/workflow-state.json` is updated with `app-agents-md: done` (only after user approval).

## Next Step Handoff

Once verified, announce that **Phases A & B (Full Blueprint + Agentic Harness Setup) are 100% complete**, and recommend proceeding to **`app-execute-milestone`** to execute **Milestone 1 (`M1`)** continuously until it passes every automated, E2E, visual, DRY, and security gate and is ready for direct user testing!
