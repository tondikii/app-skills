---
name: app-workflow
description: >-
  Master router and state manager for the 11-step Agentic Application
  Engineering workflow (PRD -> SPEC -> ARCHITECTURE -> FLOWS -> DESIGN ->
  optional FigCraft -> Curate Skills -> Design Subagents -> Plan Milestones ->
  AGENTS.md -> Execute Milestone). Use whenever the user wants to start a new
  app project, check workflow progress, resume from the last completed step,
  skip optional steps, or re-run an upstream step cleanly.
---

# App Workflow Router & State Manager

Act as the single entrypoint for the entire application engineering pipeline: inspect repository state, reconcile `.agents/workflow-state.json` against actual files on disk, show clear progress, and route immediately to the right skill without forcing the user to memorize skill names or ordering.

## Canonical Pipeline Order

```text
Phase A — Product, Architecture, Flows & Visual Design
  [1]  app-prd                -> docs/PRD.md
  [2]  app-spec               -> docs/SPEC.md
  [3]  app-architecture       -> docs/ARCHITECTURE.md
  [4]  app-flows              -> docs/FLOWS.md
  [5]  app-design             -> docs/DESIGN.md                  (skipped if has_ui: false)
  [6]  app-figcraft-design    -> docs/design/design-manifest.json [OPTIONAL / SKIPPABLE]

Phase B — Agentic Harness & Milestone Plan
  [7]  app-curate-skills      -> .agents/skills-manifest.json
  [8]  app-design-subagents   -> .agents/subagents/ROSTER.md
  [9]  app-plan-milestones    -> docs/tasks/INDEX.md
  [10] app-agents-md          -> AGENTS.md

Phase C — Autonomous Continuous Milestone Execution
  [11] app-execute-milestone  -> Executes active milestone M<n> continuously until verified
```

## Step-by-Step Procedure

### Step 1 — Inspect & Reconcile Project State

1. Check whether `.agents/workflow-state.json` exists.
2. Check which canonical artifacts actually exist on disk (`docs/PRD.md`, `docs/SPEC.md`, `docs/ARCHITECTURE.md`, `docs/FLOWS.md`, `docs/DESIGN.md`, `docs/design/design-manifest.json`, `.agents/skills-manifest.json`, `.agents/subagents/ROSTER.md`, `docs/tasks/INDEX.md`, `AGENTS.md`).
3. **Reconcile Drift**:
   - If `.agents/workflow-state.json` is missing on a fresh project, initialize it once `app-prd` begins (or create an initial pending state).
   - If an artifact exists on disk while its step is marked `in_progress`, **keep it `in_progress`** (it may be awaiting Gate 2 user approval!)—do NOT auto-promote an unapproved draft to `done` without asking. Only reconcile genuinely missing/deleted artifacts or unrecorded completed files after confirming with the user.
   - If `has_ui: false` (headless CLI/API app), automatically mark `app-design` (unless CLI formatting spec requested) and `app-figcraft-design` as `skipped`.

### Step 2 — Report Concise Pipeline Status

Display a compact status table showing each step (`done` / `in_progress` / `pending` / `skipped`), its artifact path, and the active milestone (if Phase B is complete).

### Step 3 — Route Based on User Intent

1. **Start New Project / Resume Next Step (Default)**:
   - Find the first step in canonical order with status `pending` or `in_progress`.
   - **Pending Review Gate (`in_progress` with existing artifact)**: If a Phase A/B step is `in_progress` and its artifact already exists on disk, ask whether the user approves it (marking it `done` and advancing to the next step) or wants revisions—unless the user already explicitly stated approval in their message.
   - **Optional Step Gate (`app-figcraft-design` — HARD STOP)**: When Step 5 (`app-design`) is `done` and Step 6 (`app-figcraft-design`) is `pending`, explicitly ask the user whether to **run FigCraft visual design** or **skip straight to `app-curate-skills`** and **END YOUR TURN** to wait for their reply (if they later choose skip, set `app-figcraft-design: skipped`, `has_figcraft: false`, and proceed to `app-curate-skills`).
   - **Execution Phase (`app-execute-milestone`)**: Once Steps 1–10 are complete (`AGENTS.md` is `done`), read `active_milestone` from `.agents/workflow-state.json` / `docs/tasks/INDEX.md` and route directly to `app-execute-milestone` for that milestone (or apply `M<n>-FIX-*` feedback if the current milestone is `verified_ready_for_user`).
   - Load and execute the target skill's `SKILL.md` directly (respecting every target skill's **Two-Gate HARD STOP** rules).
2. **Explicit Skip Request**:
   - Allow skipping optional steps (`app-figcraft-design`, or `app-design` when `has_ui: false`) cleanly by recording `status: "skipped"` in `.agents/workflow-state.json`.
   - Warn before skipping mandatory prerequisite steps (e.g., skipping `app-architecture` or `app-flows` degrades downstream skills), and **HARD STOP — END YOUR TURN** until the user explicitly confirms.
3. **Re-Run / Update Upstream Step (Anti-Drift Cascade Check)**:
   - If the user asks to revise an already-`done` upstream step (e.g., updating `docs/SPEC.md` or `docs/ARCHITECTURE.md`), run that skill in **refine/update mode**, then list the exact downstream artifacts affected (e.g., *"Because `SPEC.md` changed, check `FLOWS.md`, `docs/tasks/M*.md`, and refresh `AGENTS.md` if needed"*) so the repo never drifts out of sync.
4. **Brownfield / Existing Repository Support**:
   - When invoked inside an existing application repo (planning a major V2/module or introducing agentic harness discipline), run `app-prd` through `app-architecture` in **existing-codebase-aware mode** so `docs/ARCHITECTURE.md` respects current stack/manifests unless a migration is explicitly approved.

## `.agents/workflow-state.json` Canonical Schema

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
    "app-figcraft-design": { "status": "pending", "artifact": "docs/design/design-manifest.json", "optional": true },
    "app-curate-skills": { "status": "pending", "artifact": ".agents/skills-manifest.json" },
    "app-design-subagents": { "status": "pending", "artifact": ".agents/subagents/ROSTER.md" },
    "app-plan-milestones": { "status": "pending", "artifact": "docs/tasks/INDEX.md" },
    "app-agents-md": { "status": "pending", "artifact": "AGENTS.md" }
  },
  "active_milestone": null
}
```
