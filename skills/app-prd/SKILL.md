---
name: app-prd
description: >-
  Step 1 of the app workflow. Use when starting a new application or major
  feature initiative (even from a brief 1-line idea or blank prompt) to clarify
  product vision, target users, application archetype (web, mobile, desktop,
  local-only, or fullstack), V1 scope/non-goals, and success criteria in
  docs/PRD.md. Trigger when defining what to build or creating a PRD.
---

# App PRD Discovery & Authoring

Produce a crisp, decision-locked `docs/PRD.md`—the SSOT for **why** the app exists, **who** uses it, **what kind of app** it is, and **what is in/out of V1**.

## Scope Boundaries

- **Owns**: Problem, target personas, application archetype (`has_ui`, `has_backend`, platforms, persistence/offline/auth model), V1 core capabilities (3–7), explicit non-goals, hard constraints, success criteria.
- **Excludes**: `FR-*`/`BR-*` specs (`docs/SPEC.md`), tech stack/DB vendor/folders (`docs/ARCHITECTURE.md`), screens/journeys (`docs/FLOWS.md`), visual design (`docs/DESIGN.md`). Include technical constraints only if the user states a hard business requirement (e.g., "100% offline iOS app with no server").

## Interaction & Hard-Stop Rules

- **Gap-Sensitive & Minimal-Prompt Friendly**: Never complain about a short prompt and never silently guess missing product decisions. Surface every missing or ambiguous item below before drafting (skip ONLY on explicit user fast-track like *"skip questions and use defaults"*—neither a brief prompt nor a detailed brief is fast-track).
- **Harness-Optimal UX**: Use the harness's native interactive question tool (e.g., `ask_question`, `AskUserQuestion`) for bounded choices—briefly state why each choice matters and put `(Recommended)` first. Use plain text only for truly open-ended input (like a blank app idea) or when no interactive tool exists (numbered `a/b/c` options + quick-reply hint like `1a, 2b`).
- **Strict Hard Stop**: Whenever asking questions or presenting a draft for review, **stop immediately**—do NOT write `docs/PRD.md` or advance in the same turn.
- **State Discipline**: Keep `steps["app-prd"].status = "in_progress"` until the user explicitly approves the drafted `docs/PRD.md`; mark `"done"` only after approval.

## Procedure

### Step 1 — Intake & Gap Scan

1. Inspect workspace for existing briefs, README, or prior `docs/PRD.md`. If `docs/PRD.md` already exists, ask whether to **refine/update** or **start fresh** and **HARD STOP**.
2. Extract everything already stated unambiguously; flag every missing, vague, or unverified dimension across these 6 areas:
   1. **Problem & Core Value**: What concrete pain/workflow does it solve?
   2. **Users & Roles**: Solo user vs. team/multi-role, device & connectivity context?
   3. **Application Archetype**: Platform(s) (Web / Mobile / Desktop / CLI / Hybrid), UI vs. headless (`has_ui`), remote backend vs. local-only DB vs. local-first sync (`has_backend`), auth needs?
   4. **V1 Core Capabilities**: The 3–7 essential user outcomes that make V1 genuinely useful.
   5. **Explicit Non-Goals**: Tempting features deliberately deferred to V2 so V1 stays sharp.
   6. **Constraints & Success Bar**: Hard constraints (privacy/local-only, zero paid APIs, compliance, offline) and measurable V1 success signals.

### Step 2 — Adaptive Multi-Round Discovery (Gate 1 — HARD STOP)

1. **Zero-Idea Entry**: If the user invoked `app-prd` without describing an app yet, briefly ask what app they want to build (who it's for and the main problem it solves) in plain text and **HARD STOP**.
2. **Single-Round Target (Batch All Unlocked Gaps)**:
   - Ask **all** still-missing critical decisions in **1 crisp round** (up to 5–6 focused items)—never trickle questions across 3 rounds, never re-ask settled facts, and never collapse unrelated choices into *"Use defaults?"*.
   - **Stress-Test Detailed Briefs**: Flag hidden blind spots (V1 bloat, overlapping roles, offline/auth realism, unclear success bar) in that same round. If every dimension is already unmistakably settled, draft straight to Gate 2.
   - Set `steps["app-prd"].status = "in_progress"` (if `.agents/workflow-state.json` exists), ask via Harness-Optimal UX, and **HARD STOP**.
3. **Follow-Up Only on New Forks**: Run Round 2 **only** if replies expose a genuine new high-impact gap; otherwise proceed directly to Step 3.

### Step 3 — Draft `docs/PRD.md`

1. Read [prd-template.md](./references/prd-template.md) and populate `docs/PRD.md` concisely with verifiable language—no filler, no premature tech-stack lock-in.
2. Fill the **Application Archetype & Profile** table completely (`app_archetype`, `has_ui`, `has_backend`, persistence, auth, offline) so all downstream skills adapt cleanly.
3. Create or update `.agents/workflow-state.json` with `project_name`, `app_archetype`, `has_ui`, `has_backend`, and `steps["app-prd"].status = "in_progress"`.

### Step 4 — Review Gate (Gate 2 — HARD STOP) & Handoff

1. Summarize the drafted `docs/PRD.md` in a **scannable 5–8 line brief** (archetype, personas, V1 capabilities, non-goals, key assumptions) and ask to approve or edit via Harness-Optimal UX. **HARD STOP.**
2. **After explicit approval** (or after applying requested edits and confirming):
   - Verify: all 6 dimensions locked, template followed, V1 capabilities & non-goals non-overlapping, zero premature tech-stack leaks, `.agents/workflow-state.json` updated to `steps["app-prd"].status = "done"`.
   - Recommend proceeding to **`app-spec`** (`docs/SPEC.md`).
