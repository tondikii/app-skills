---
name: app-plan-milestones
description: >-
  Use after .agents/subagents/ROSTER.md is ready (and BEFORE AGENTS.md) to
  decompose all known application scope into strategic, right-sized,
  user-testable milestones, parallel execution waves, and atomic agent-sized
  tasks under docs/tasks/ (INDEX.md + M1..Mn.md). Enforces Wave 0 strict
  tooling, split shared UI primitives & complex controls, clean Mock-to-Real
  seams, Pre-Flight blocker checks, DRY reuse directives, FigCraft frame links,
  manual user test scripts, and automated milestone exit gates. Trigger when
  planning tasks or milestones, or proceeding to step 9 of the workflow.
---

# App User-Testable Milestones & Parallel Wave Task Planning

Synthesize all Phase A blueprints, `.agents/skills-manifest.json`, and `.agents/subagents/ROSTER.md` into an execution-ready, milestone-organized plan under `docs/tasks/` (`INDEX.md` + one file per milestone `M1-<slug>.md`, `M2-<slug>.md`, ...).

> **Core Principle (Tangible User-Testable Progress & Uninterrupted Execution)**: Every milestone MUST deliver a **runnable, demoable increment where the user can directly test and feel real progress**—never an invisible "shadow milestone" (e.g., pure boilerplate or backend tables with nothing testable by the user). Each milestone is designed to be executed continuously from Wave 0 to Exit Gate by `app-execute-milestone`, stopping only at the milestone boundary for direct user testing.

## Scope & SSOT Boundaries

- **Owns**:
  - Master Milestone Roadmap, live progress summary, Phase A 100% traceability audit, and Post-Milestone User Feedback protocol in `docs/tasks/INDEX.md`
  - Individual per-milestone execution plans in `docs/tasks/M<n>-<slug>.md` (goal, Pre-Flight requirements, user-testable outcome, Manual User Test Script, Automated Milestone Exit Gate, parallel/sequential Execution Waves, and right-sized atomic tasks `M<n>-T<nn>` with exact `Files`, `Interfaces` [`Consumes`/`Produces`], `States` for UI tasks, and FigCraft refs)
- **Does NOT own**:
  - Product/spec/architecture/design decisions (trace back to `FR-*`, `ADR-*`, `SCR-*`, `FLW-*`, `CMP-*`—never invent unapproved scope)
  - Subagent role definitions (`.agents/subagents/`)
  - Root `AGENTS.md` (`app-agents-md`, which runs immediately after this step so it links real milestones)

## Prerequisites

1. Read `.agents/workflow-state.json` (`app_archetype`, `has_ui`, `has_backend`, `has_figcraft`).
2. Read `docs/PRD.md`, `docs/SPEC.md`, `docs/ARCHITECTURE.md`, `docs/FLOWS.md`, `docs/DESIGN.md`, `docs/design/design-manifest.json` (if `has_figcraft: true`), `.agents/skills-manifest.json`, and `.agents/subagents/ROSTER.md`.
3. If `.agents/subagents/ROSTER.md` is missing, stop and recommend running `app-design-subagents` first so every task can be assigned to a real subagent with non-overlapping paths.

> **Interactive Two-Gate Rule (Non-Negotiable — All Harnesses)**
> - **Gate 1 (Roadmap Lock)**: NEVER write `docs/tasks/INDEX.md` or `docs/tasks/M*.md` files in the same turn that you propose the Milestone Roadmap. Set `steps["app-plan-milestones"].status = "in_progress"` and **END YOUR TURN IMMEDIATELY** until the user confirms (unless explicitly opted into Fast-Track).
> - **Gate 2 (Review Lock)**: NEVER mark `steps["app-plan-milestones"].status = "done"` until the user reviews and approves the generated milestone plans.

## Step-by-Step Procedure

Read [milestone-templates.md](./references/milestone-templates.md) before drafting.

### Step 1 — Design Strategic, Right-Sized, User-Testable Milestones

Partition V1 scope into **3–6 strategic, user-testable milestones** (targeting **~6–16 atomic tasks per milestone** so users get fast, tangible demos without bloated 40-task monoliths), adapted strictly to the app archetype:

- **UI + Persistence App (Fullstack Web or Local-DB Mobile)**:
  - **`M1` — Interactive Core UI & Realistic Mock Data**: User launches the real app, navigates core `SCR-*` screens, interacts with proper custom Select/Combobox/DatePicker/Dialog controls, experiences realistic seeded mock data & all core states (loading/empty/error), and validates UX & visual parity against `DESIGN.md` / FigCraft immediately. *(For very large apps with 10+ screens, put the Hero Core Flows in `M1` so the first demo ships quickly!)*
  - **`M2` — Real Persistence & Core Data Flows**: Swaps the Mock Repository cleanly via the repository boundary for the Real DB (remote API + DB or local SQLite/IndexedDB/Drift) with migrations, deterministic seeds, and real CRUD—user creates/edits/filters/deletes, reloads/restarts the app, and verifies real persisted data.
  - **`M3` — Auth, Secondary Flows & External Integrations** *(split into `M3`/`M4` if rich, or merge if single-user self-contained)*: Accounts/roles, remaining screens, uploads/exports/third-party integrations, offline sync—user tests full end-to-end workflows.
  - **`M<last>` — Hardening, Edge Cases, Polish & Release Readiness**: Remaining edge states, dark-mode & responsive polish, full E2E + visual + a11y + security/perf audits, production build/packaging.
- **Client-Only Web App (No Backend)**:
  - `M1` Interactive Core UI + Sample Data → `M2` Full Domain Engine & Local Persistence → `M3` Secondary Flows, Import/Export & Hardening.
- **Headless API / CLI App (`has_ui: false`)**:
  - `M1` Runnable End-to-End Core Vertical Slice (real CLI commands / API endpoints with seeded DB and live runnable demo script) → `M2` Full Feature Commands/Endpoints & Auth/Integrations → `M3` Hardening, Perf/Security & Packaging.

**Anti-Shadow-Milestone & Mock-to-Real Seam Checks**:
1. For EVERY milestone, verify: *"Can the user run a concrete 3–8 step Manual User Test Script and visibly feel meaningful new working functionality?"* If not, restructure.
2. Enforce the **Mock-to-Real Seam Rule**: In `M1`, feature UI MUST call the repository/service interface (`docs/ARCHITECTURE.md` Section 3.5)—NEVER hardcode mock arrays inside UI components—so `M2` swaps Mock → Real with zero UI rewrite.

### Step 2 — Structure Pre-Flight Checks, Parallel Waves & Right-Sized Atomic Tasks

Inside every `docs/tasks/M<n>-<slug>.md`, engineer the plan for **zero unexpected mid-milestone stalls** and **clean parallel execution**:

1. **Mandatory Pre-Flight Requirements Block (Prevents Mid-Milestone Stalls)**:
   - List every required env var, external credential, Docker/local service, dev server start command, and ready URL/healthcheck at the top of each milestone file so `app-execute-milestone` validates prerequisites *once before Wave 0* instead of stalling halfway through Wave 3.
2. **Milestone 1 Structural Foundation (Enforces Tooling, DRY & Proper Controls)**:
   - **Wave 0 (Sequential — `foundation-tooling-engineer`)**: Initialize canonical modular folder tree from `docs/ARCHITECTURE.md`, configure **strict typecheck, linter (with import boundary rules), formatter, test runner**, env config, `schemas/` single-source schemas, and core `lib/` utilities.
   - **Wave 1 (Parallel Foundations — Split Cleanly So No Single Task Overflows Context)**:
     - Split `design-system-engineer` work into focused tasks when there are many components (e.g., base tokens & primitives → complex interactive controls [`Select`, `Combobox`, `DatePicker`, `Dialog`, `Drawer`, `Table`] → shared composites [`PageHeader`, `FilterBar`, `EmptyState`, `ErrorBanner`, `ConfirmDialog`]).
     - Run `database-persistence-engineer` (repository interfaces + deterministic seeded **Mock Repository**) and `integrations-storage-engineer` (mock external adapters, if any) **in parallel** with `design-system-engineer`!
   - **Wave 2+ (Parallel Feature Waves)**: Disjoint vertical feature slices/screens executed in parallel.
   - **Subsequent Milestones (`M2+`) Wave Pattern**: Skip Wave 0 scaffold—start `M2` with **DB Migrations + Seeds + Real Repository/API Adapter** → **Swap DI binding (Mock → Real)** → **Integration & Reload-Persistence E2E Regression** (re-verifying prior milestone flows against real persistence).
3. **Zero-Boilerplate, Zero-Context-Ready Task Format (Superpowers `writing-plans` Style)**:
   - Keep each task compact and directly executable by an isolated subagent (~2–8 cohesive files, 1 focused turn) using **only 4 high-signal blocks** (see [milestone-templates.md](./references/milestone-templates.md)):
     1. **Status Header + One-line Metadata**: `### [ ] M1-T01: <Title>` followed by `Subagent | Skills | Refs (FR/SCR/FLW/CMP + FigCraft PNG) | Depends` *(plus `States: ...` from `FLOWS.md` on UI screen tasks)*
     2. **`Files`**: Exact `Create`, `Modify`, and `Test` file paths (no vague directory hand-waving; verify **zero overlapping files** within any `[Parallel]` wave!)
     3. **`Interfaces`**:
        - `Consumes`: exact existing/earlier `components/ui/*`, `components/shared/*`, `lib/*`, `schemas/*`, and `repositories/*` signatures this task **MUST reuse** (mechanically enforces DRY & proper controls!)
        - `Produces`: exact exported symbols/types that downstream tasks rely on (eliminates interface mismatch across parallel subagents!)
     4. **Checkable `Steps` (`- [ ]`)**:
        - *Logic, schema, repository, API & feature tasks*: strict **TDD Red-Green-Verify** steps (write failing test → confirm failure → implement minimal clean code → confirm tests + typecheck + lint pass → atomic commit).
        - *Scaffold/config & read-only audit tasks*: crisp **Action → Verify Command** steps (no artificial TDD ceremony where no behavioral unit exists).
4. **Final Verification Wave & Automated Milestone Exit Gate**:
   - Unit/integration tests (`unit-integration-tester`) + E2E QA (`e2e-qa-engineer` running `playwright-cli` / mobile runner against target `FLW-*`, **explicitly clicking open Select/Combobox/DatePicker/Dialog controls**) → Parallel read-only Milestone Gate (`code-reviewer` DRY/standards/anti-raw-control audit + `security-reviewer` + `visual-qa-auditor` if UI/FigCraft + `a11y-performance-auditor` if scoped).

### Step 3 — User Confirmation Gate on Milestone Roadmap (HARD STOP)

1. Set `steps["app-plan-milestones"].status = "in_progress"` in `.agents/workflow-state.json`.
2. Present a concise table of the proposed Milestones (`M1`..`Mn`, User-Testable Outcome, Pre-Flight dependencies, task count, and wave structure) and highlight any scope-sequencing trade-offs (e.g., which features land in `M1` vs. `M2`/`M3`).
3. **HARD STOP — DO NOT create `docs/tasks/INDEX.md` or any `docs/tasks/M*.md` files in this turn.** Use a blocking question tool only if your harness pauses execution; otherwise ask for approval or adjustments and **END YOUR TURN IMMEDIATELY** (skip this stop ONLY if the user explicitly opted into Fast-Track).

### Step 4 — Generate `docs/tasks/INDEX.md` & `docs/tasks/M<n>-<slug>.md`, Review Gate (HARD STOP) & State Update

Only after the user confirms the roadmap in Step 3:

1. Create `docs/tasks/INDEX.md` (including the **100% Phase A Traceability Audit** and **Post-Milestone User Feedback Protocol**) and each `docs/tasks/M<n>-<slug>.md` following [milestone-templates.md](./references/milestone-templates.md).
2. Confirm **zero uncovered IDs** across `FR-*`, `BR-*`, `NFR-*`, `SCR-*`, `FLW-*`, and `CMP-*`.
3. Keep `steps["app-plan-milestones"].status = "in_progress"`, present a concise summary of the generated milestones, traceability audit, and `M1` Pre-Flight requirements, and **HARD STOP — END YOUR TURN** for final user review.
4. **On the next turn, only after explicit user approval**, update `.agents/workflow-state.json`:
   - `steps["app-plan-milestones"].status = "done"`
   - `active_milestone = "M1"`
   and deliver the Next Step Handoff below.

## Exit Criteria (Verification Checklist)

Before marking `app-plan-milestones: done`, verify:
- [ ] The user explicitly confirmed the Milestone Roadmap **before** `docs/tasks/*` files were generated (unless user explicitly opted into Fast-Track).
- [ ] `docs/tasks/INDEX.md` and one `docs/tasks/M<n>-<slug>.md` per milestone exist and follow [milestone-templates.md](./references/milestone-templates.md).
- [ ] Every milestone is right-sized (~6–16 tasks), delivers a tangible user-testable outcome, includes a **Pre-Flight Requirements** block, a **Manual User Test Script**, and an **Automated Milestone Exit Gate** (zero shadow milestones).
- [ ] Milestone 1 enforces Wave 0 (canonical folder tree + strict mechanical tooling + schemas/lib) and Wave 1 (split shared accessible `components/ui/*` & complex controls + Mock repositories wired via repository interfaces) BEFORE feature screen waves.
- [ ] Every task uses the compact Superpowers-style format: status header (`### [ ] M<n>-T<nn>`), one-line metadata (`Subagent | Skills | Refs | Depends` + `States` for UI tasks), exact `Files` (`Create`/`Modify`/`Test`), explicit `Interfaces` (`Consumes` enforcing DRY reuse + `Produces` locking exported signatures), and appropriate checkable `Steps` (TDD for behavioral code; Action→Verify for scaffold/audits).
- [ ] `M2+` milestones include clean Mock→Real swap (where applicable) and regression verification for prior milestones in their Exit Gates.
- [ ] Zero parallel waves contain overlapping `Files`, and complex UI primitives are split cleanly so no single task overflows context.
- [ ] 100% of `FR-*`, `BR-*`, `NFR-*`, `SCR-*`, `FLW-*`, and `CMP-*` IDs from Phase A are traced across milestones with 0 uncovered items.
- [ ] The user explicitly reviewed and approved the milestone plans, and `.agents/workflow-state.json` is updated (`app-plan-milestones: done`, `active_milestone: "M1"`) only after user approval.

## Next Step Handoff

Once verified, summarize the Milestone Roadmap and recommend proceeding to **`app-agents-md`** (the final setup compilation step) to synthesize all artifacts, codebase/DRY/UI guardrails, skills, subagents, and live milestone links into root `AGENTS.md`.
