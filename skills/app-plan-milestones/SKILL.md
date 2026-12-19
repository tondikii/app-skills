---
name: app-plan-milestones
description: >-
  Step 9: Decompose V1 scope into user-testable milestones (M1..Mn), Wave 0
  tooling, and compact role-aligned task plans under docs/tasks/.
---

# App Milestone & Task Planning (`docs/tasks/`)

Turn Phase A docs, `skills-manifest.json`, and `ROSTER.md` into **3–6 runnable, user-testable milestones** (**~5–10 cohesive tasks each**)—never invisible "shadow milestones".

**Scope**: Owns `docs/tasks/INDEX.md` and `docs/tasks/M<n>-<slug>.md`. Excludes new unapproved scope, subagent definitions, and `AGENTS.md`.

**Rules**: Never write `docs/tasks/*` before Gate 1 roadmap confirmation (skip only on explicit fast-track defaults). Use native interactive prompts with `(Recommended)` first (numbered `a/b/c` fallback). **HARD STOP** at Gate 1 and Gate 2. Keep `steps["app-plan-milestones"].status = "in_progress"` until Gate 2 approval.

## Procedure

Load [milestone-templates.md](./references/milestone-templates.md).

1. **Audit (1 parallel batch)**: Read `.agents/workflow-state.json`, Phase A docs, `skills-manifest.json`, `ROSTER.md`, and `docs/design/design-manifest.json` (if `has_figcraft: true`). Stop if `ROSTER.md` (or required `design-manifest.json`) is missing. Partition by archetype:
   - **UI + Persistence**: `M1` Core UI + Seeded Mock (calls repo interfaces—zero hardcoded mock arrays in UI!) → `M2` Real Persistence & CRUD swap → `M3` Auth / Secondary / Integrations → `M<last>` Hardening & Release.
   - **Client-Only Web**: `M1` Core UI + Sample → `M2` Domain + Local Persistence → `M3` Secondary & Hardening.
   - **Headless CLI / API (`!has_ui`)**: `M1` Runnable Vertical Slice → `M2` Full Commands/Auth/Integrations → `M3` Hardening & Packaging.
2. **Gate 1 — Roadmap (STOP)**: Set `status = "in_progress"`. Show `Milestone | User-Testable Outcome | Pre-Flight | Est. Tasks | Key Scope` and ask sequencing trade-offs (e.g., `M1` fast demo vs. vertical slice). **STOP.**
3. **Generate**: Write `INDEX.md` and all `M<n>-<slug>.md` files **in parallel in 1 turn** per `milestone-templates.md`. Ensure:
   - Every milestone starts with `Pre-Flight`, `User Test Script`, and `Exit Gate`.
   - `M1` Wave 0 (`foundation-tooling-engineer`) is a **HARD blocking sequential gate**; Wave 1+ groups cohesive files per role with **zero overlapping `Files`** inside parallel waves.
   - Every task specifies `Interfaces` (`Consumes`/`Produces`), `States` (if UI), FigCraft PNG ref (if `has_figcraft`), and quiet targeted verification—full suites wait for Wave/Exit Gate.
   - **0 uncovered IDs** across `FR-*`, `BR-*`, `NFR-*`, `SCR-*`, `FLW-*`, `CMP-*`.
4. **Gate 2 — Review (STOP) & Handoff**: Summarize milestones, task counts, traceability audit, and `M1` Pre-Flight; ask approve/edit (**STOP**). On approval, set `steps["app-plan-milestones"].status = "done"`, `active_milestone = "M1"`, and recommend **`app-agents-md`**.
