---
name: app-workflow
description: >-
  Master router and state manager for the 11-step Agentic Application
  Engineering workflow (PRD -> SPEC -> ARCHITECTURE -> FLOWS -> DESIGN ->
  Curate Skills -> Design Subagents -> optional FigCraft -> Plan Milestones ->
  AGENTS.md -> Execute Milestone). Use when the user wants to start a new app
  project (even with a minimal idea or blank prompt), check workflow progress,
  resume/continue to the next step, skip an optional step, or revise an
  upstream doc cleanly.
---

# App Workflow Router & State Manager

Single entrypoint for the full application engineering pipeline: reconcile `.agents/workflow-state.json` with files on disk, report concise progress, and route straight into the right skill—even from a 1-word prompt like *"start"* or *"continue"*.

## Interaction & Hard-Stop Rules

- **Harness-Optimal UX**: Whenever asking a routing decision (approve an `in_progress` draft, run vs. skip FigCraft, confirm skipping a mandatory step, or clarify intent), prefer the harness's native interactive question tool (e.g., `ask_question`, `AskUserQuestion`) with concise options and `(Recommended)` first; otherwise print numbered `a/b/c` options with a quick-reply hint.
- **Strict Hard Stop**: Whenever asking the user a question, **stop immediately**—do NOT proceed to the target skill or write artifacts in the same turn.
- **Zero Redundant Questions**: Never ask something the user already stated in their prompt.

## Canonical Pipeline

```text
Phase A — Product, Architecture, Flows & Design
  [1]  app-prd                -> docs/PRD.md
  [2]  app-spec               -> docs/SPEC.md
  [3]  app-architecture       -> docs/ARCHITECTURE.md
  [4]  app-flows              -> docs/FLOWS.md
  [5]  app-design             -> docs/DESIGN.md                  (skipped if has_ui: false)

Phase B — Agentic Harness, Optional FigCraft & Milestone Plan
  [6]  app-curate-skills      -> .agents/skills-manifest.json
  [7]  app-design-subagents   -> .agents/subagents/ROSTER.md
  [8]  app-figcraft-design    -> docs/design/design-manifest.json [OPTIONAL — runs if has_figcraft: true]
  [9]  app-plan-milestones    -> docs/tasks/INDEX.md
  [10] app-agents-md          -> AGENTS.md

Phase C — Autonomous Milestone Execution
  [11] app-execute-milestone  -> Executes active milestone M<n> until verified
```

## Procedure

### Step 1 — Inspect & Reconcile State

1. **Single-Turn Inspection**: Read `.agents/workflow-state.json` and check canonical `docs/` + `.agents/` artifact existence in **one parallel batch / single listing command** (never probe files one by one).
2. **Reconcile Carefully**:
   - Missing state file on a fresh repo: initialize it when `app-prd` begins (using the schema below).
   - Artifact exists while step is `in_progress`: **keep `in_progress`** (it may still await Gate 2 approval)—never auto-promote to `done` without user confirmation.
   - Artifact exists on disk with no matching state record (or was manually deleted while marked `done`): note the mismatch and ask the user whether to trust disk state or re-run before continuing (**HARD STOP**).
   - If `has_ui: false`: auto-mark `app-design` (unless user requests CLI output formatting spec) and `app-figcraft-design` as `skipped`.

### Step 2 — Report Compact Status

Show a tight progress table (step, status, artifact, and `active_milestone` when in Phase C). Skip lengthy prose if immediately routing into the next skill.

### Step 3 — Route by Intent

1. **Start New Project / Resume Next Step (Default)**:
   - Pick the first step in canonical order with status `in_progress` or `pending`.
   - **Pending Gate 2 Review (`in_progress` + artifact exists)**: Unless the user already stated approval, ask whether to approve & advance or revise (**HARD STOP**).
   - **Optional FigCraft Opt-In Gate (Before Skills & Subagents)**: When `app-design` is `done` and `app-curate-skills` is `pending`, check whether `has_figcraft` was already locked in `app-design` (or stated in the user's message). If undecided, ask **Use FigCraft visual design (Step 8)** vs. **Skip FigCraft** (**HARD STOP**) so `app-curate-skills` and `app-design-subagents` know whether to include FigCraft support. On skip, set `has_figcraft: false` and `app-figcraft-design: skipped`; on opt-in, set `has_figcraft: true` and keep `app-figcraft-design: pending`, then route to `app-curate-skills`.
   - **Running Step 8 (`app-figcraft-design`)**: After `app-design-subagents` is `done`, route to `app-figcraft-design` if `has_figcraft: true` (and `pending`/`in_progress`), or skip straight to `app-plan-milestones` if `has_figcraft: false` / `skipped`.
   - **Phase C Execution**: Once `app-agents-md` is `done`, read `active_milestone` from `.agents/workflow-state.json` / `docs/tasks/INDEX.md` and route to `app-execute-milestone` (or handle `M<n>-FIX-*` feedback if current milestone is `verified_ready_for_user`).
   - Load and follow the target skill's `SKILL.md` directly, honoring all of its questioning and hard-stop rules.
2. **Explicit Skip Request**:
   - Allow skipping `app-figcraft-design` (or `app-design` when `has_ui: false`) cleanly (`status: "skipped"`).
   - Warn before skipping mandatory steps (`app-spec`, `app-architecture`, `app-flows`, etc.) and **HARD STOP** until confirmed.
3. **Upstream Revision (Anti-Drift Cascade)**:
   - Re-run the requested upstream skill in refine/update mode, then list the exact downstream artifacts impacted so nothing drifts out of sync.
4. **Brownfield / Existing Codebase**:
   - Inspect existing manifests (`package.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`, `pubspec.yaml`, etc.) and carry existing stack constraints cleanly through `app-prd` → `app-architecture`.

## `.agents/workflow-state.json` Schema

```json
{
  "version": 1,
  "project_name": "string",
  "app_archetype": "fullstack-web | client-only-web | mobile-local-db | mobile-fullstack | desktop | cli-api | hybrid",
  "has_ui": true,
  "has_backend": true,
  "has_figcraft": false,
  "steps": {
    "app-prd": { "status": "pending", "artifact": "docs/PRD.md" },
    "app-spec": { "status": "pending", "artifact": "docs/SPEC.md" },
    "app-architecture": { "status": "pending", "artifact": "docs/ARCHITECTURE.md" },
    "app-flows": { "status": "pending", "artifact": "docs/FLOWS.md" },
    "app-design": { "status": "pending", "artifact": "docs/DESIGN.md" },
    "app-curate-skills": { "status": "pending", "artifact": ".agents/skills-manifest.json" },
    "app-design-subagents": { "status": "pending", "artifact": ".agents/subagents/ROSTER.md" },
    "app-figcraft-design": { "status": "pending", "artifact": "docs/design/design-manifest.json", "optional": true },
    "app-plan-milestones": { "status": "pending", "artifact": "docs/tasks/INDEX.md" },
    "app-agents-md": { "status": "pending", "artifact": "AGENTS.md" }
  },
  "active_milestone": null
}
```
