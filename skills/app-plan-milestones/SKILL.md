---
name: app-plan-milestones
description: >-
  Step 9 of the app workflow. Use after .agents/subagents/ROSTER.md (and
  optional Step 8 FigCraft handoff) are ready—and BEFORE AGENTS.md, even from
  a minimal prompt like "plan milestones" or "continue"—to decompose all V1
  scope into user-testable milestones, parallel waves, and compact zero-context
  atomic tasks under docs/tasks/ (INDEX.md + M1..Mn.md).
---

# App User-Testable Milestones & Parallel Wave Task Planning

Synthesize Phase A blueprints, `.agents/skills-manifest.json`, and `.agents/subagents/ROSTER.md` into an execution-ready milestone roadmap under `docs/tasks/` (`INDEX.md` + `M1-<slug>.md`, `M2-<slug>.md`, ...).

> **User-Testable Progress**: Every milestone MUST deliver a **runnable, demoable increment** the user can directly verify via a short Manual User Test Script—never an invisible "shadow milestone" (pure boilerplate or unreachable backend tables).

## Scope Boundaries

- **Owns**: `docs/tasks/INDEX.md` (roadmap, live status, 100% Phase A traceability audit, `M<n>-FIX-*` feedback protocol) and `docs/tasks/M<n>-<slug>.md` (Pre-Flight checks, User Test Script, Automated Exit Gate, parallel/sequential waves, atomic tasks `M<n>-T<nn>`).
- **Excludes**: New unapproved scope (100% trace to `FR-*`/`BR-*`/`NFR-*`/`SCR-*`/`FLW-*`/`CMP-*`), subagent definitions (`.agents/subagents/`), root `AGENTS.md` (`app-agents-md`).

## Interaction & Hard-Stop Rules

- **Gap-Sensitive & Minimal-Prompt Friendly**: Works from *"lanjut milestones"*. Never write `docs/tasks/*` before user confirmation of the proposed Milestone Roadmap and sequencing trade-offs (skip ONLY on explicit user fast-track).
- **Harness-Optimal UX**: Present the proposed milestone table, then confirm roadmap approval and any sequencing trade-offs (e.g., which features land in `M1` fast demo vs. `M2`/`M3`, or mock-first `M1` vs. vertical-slice `M1`) using the harness's native interactive question tool (or numbered `a/b/c` markdown + quick-reply hint).
- **Strict Hard Stop**: Always **stop immediately** at Gate 1 (proposed roadmap) and Gate 2 (generated milestone files).
- **State Discipline**: Keep `steps["app-plan-milestones"].status = "in_progress"` until explicit user approval at Gate 2; mark `"done"` and set `active_milestone = "M1"` only after approval.

## Procedure

Read [milestone-templates.md](./references/milestone-templates.md) before drafting.

### Step 1 — Prerequisites & Milestone Partitioning

1. Read `.agents/workflow-state.json`, Phase A docs (`PRD.md`..`DESIGN.md`), `.agents/skills-manifest.json`, `.agents/subagents/ROSTER.md`, and `docs/design/design-manifest.json` (if `has_figcraft: true`). Stop if `ROSTER.md` is missing (or if `has_figcraft: true` and `docs/design/design-manifest.json` is missing).
2. Partition V1 into **3–6 strategic, user-testable milestones** (**~6–16 atomic tasks per milestone**), adapted to the archetype:
   - **UI + Persistence (Fullstack Web or Local-DB Mobile)**:
     - `M1` Interactive Core UI + Seeded Mock Data (real runnable app, proper custom Select/Combobox/DatePicker/Dialog controls, core `SCR-*` screens & states, visual parity) → `M2` Real Persistence & Core CRUD (clean Mock→Real swap via repository interface, migrations, seeds, reload persistence) → `M3` Auth, Secondary Flows & Integrations *(split or merge based on scope)* → `M<last>` Hardening, Edge Cases, Polish & Release.
   - **Client-Only Web**: `M1` Interactive Core UI + Sample Data → `M2` Full Domain Engine & Local Persistence → `M3` Secondary Flows, Import/Export & Hardening.
   - **Headless CLI / API (`has_ui: false`)**: `M1` Runnable Core Vertical Slice (seeded DB + live CLI/HTTP demo) → `M2` Full Commands/Endpoints & Auth/Integrations → `M3` Hardening & Packaging.
3. Enforce **Mock-to-Real Seam**: In `M1`, feature UI MUST call repository interfaces from `ARCHITECTURE.md`—never hardcode mock arrays inside UI components—so `M2` swaps cleanly with zero UI rewrite.

### Step 2 — Roadmap Confirmation Gate (Gate 1 — HARD STOP)

1. Set `steps["app-plan-milestones"].status = "in_progress"`.
2. Present a concise Milestone Roadmap table (`Milestone | User-Testable Outcome | Pre-Flight | Est. Tasks | Key Scope`) and ask any sequencing trade-offs via Harness-Optimal UX.
3. **HARD STOP.** Do NOT write `docs/tasks/*` in this turn.

### Step 3 — Generate `INDEX.md` & `M<n>-<slug>.md` Plans

After Gate 1 confirmation, author `docs/tasks/INDEX.md` and each `docs/tasks/M<n>-<slug>.md` per [milestone-templates.md](./references/milestone-templates.md):
1. **Pre-Flight Block**: List required env vars, services (`docker compose up -d`), dev start command, and Ready URL at the top of every milestone so execution never stalls mid-wave.
2. **Wave Ordering**:
   - `M1` Wave 0 (sequential — `foundation-tooling-engineer`): canonical folder tree, strict typecheck/lint (with import boundaries)/format/test tooling, `config/`, `schemas/`, `lib/`.
   - `M1` Wave 1 (parallel, split cleanly so no task overflows context): `design-system-engineer` (tokens/base primitives → complex controls [`Select`, `Combobox`, `DatePicker`, `Dialog`, `Drawer`, `Table`] → shared composites) **in parallel with** `database-persistence-engineer` (repository interfaces + seeded Mock adapter) and mock integration adapters.
   - `M1` Wave 2+: parallel disjoint vertical feature slices.
   - `M2+`: start directly with DB migrations/seeds/Real adapter → DI swap → integration & prior-milestone regression E2E.
   - Final Wave per milestone: unit/integration tests + E2E QA (clicking open complex controls) + parallel read-only Milestone Gate (`code-reviewer`, `security-reviewer`, `visual-qa-auditor` if UI).
3. **Compact Zero-Context Tasks (`M<n>-T<nn>`)**: ~2–8 cohesive files per task, zero overlapping `Files` within any parallel wave, explicit `Interfaces` (`Consumes` enforcing DRY reuse + `Produces` locking exports), `States` on UI tasks, FigCraft PNG refs (if `has_figcraft: true`), and checkable `Steps` (TDD Red-Green-Verify for behavioral code; Action→Verify for scaffold/audits).
4. **100% Traceability Check**: Confirm **0 uncovered IDs** across `FR-*`, `BR-*`, `NFR-*`, `SCR-*`, `FLW-*`, and `CMP-*`. Keep `steps["app-plan-milestones"].status = "in_progress"`.

### Step 4 — Review Gate (Gate 2 — HARD STOP) & Handoff

1. Summarize milestones, task counts, 100% traceability audit, and `M1` Pre-Flight requirements; ask for approval via Harness-Optimal UX. **HARD STOP.**
2. **After explicit approval**:
   - Verify: zero shadow milestones, zero overlapping parallel files, 100% Phase A traceability, `.agents/workflow-state.json` updated (`steps["app-plan-milestones"].status = "done"`, `active_milestone = "M1"`).
   - Recommend proceeding to **`app-agents-md`** (root `AGENTS.md`).
