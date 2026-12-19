---
name: app-flows
description: >-
  Use after docs/ARCHITECTURE.md is ready (and BEFORE docs/DESIGN.md) to map
  the complete screen/route inventory (SCR-*), per-screen functional breakdown,
  navigation graph, end-to-end user journeys (FLW-*), interaction/edge states
  (loading, empty, error, offline), and required complex UI controls in
  docs/FLOWS.md. Trigger when the user asks to map user flows, screens, states,
  or proceed to step 4 of the application workflow.
---

# App User Journeys, Screen Inventory & Interaction Flows

Translate `docs/SPEC.md` and `docs/ARCHITECTURE.md` into a complete, canonical `docs/FLOWS.md` **before** visual design begins—ensuring every screen, modal, drawer, interactive control, state transition, and error/recovery path is explicitly inventoried so `app-design`, `app-figcraft-design`, and `app-plan-milestones` never guess or miss surfaces.

## Scope & SSOT Boundaries

- **Owns**:
  - Canonical Screen / Surface Inventory (`SCR-01`, `SCR-02`, ...) including routes, modals, drawers, sheets, auth guards, required interactive controls, and required UI states
  - Per-Screen Functional Breakdown (Information Architecture per `SCR-*`: sections/regions, displayed & editable data fields, available actions/CTAs with target `SCR-*`/`FLW-*`, and state-specific content)
  - Global Navigation & Information Architecture Map (Mermaid `flowchart`)
  - End-to-End User Journeys (`FLW-01`, `FLW-02`, ...) covering user-visible happy paths, validation/cancel paths, and error recovery UX
  - User-Facing State Machines (Mermaid `stateDiagram-v2` for multi-step wizards, entity lifecycle UX, or visible sync states)
  - Cross-cutting UX flows (first-run/empty workspace, destructive confirmations/undo, session-expired UX, offline indicator/recovery UX)
  - Critical-Path E2E Verification Matrix (identifying which `FLW-*` flows must be automated in E2E QA)
- **Does NOT own (Strictly Zero Redundancy with `ARCHITECTURE.md` & `DESIGN.md`)**:
  - System topology, technical request/data lifecycle, repository/adapter mechanics (Mock vs. Real), API envelopes, DB schemas, token-refresh internals, or sync algorithms (`docs/ARCHITECTURE.md` — reference by ID/endpoint name only if needed, never restate)
  - Visual styling, color/typography tokens, spacing, or detailed component anatomy (`docs/DESIGN.md`)
  - Functional requirement definitions (`docs/SPEC.md`)

*(Note for headless/CLI/API-only apps where `has_ui: false`: replace Screen Inventory with a **Command / Endpoint Surface Inventory** (`SCR-*`) and map end-to-end CLI/API invocation & error flows cleanly.)*

## Prerequisites

1. Read `docs/SPEC.md` (all `FR-*`, `BR-*`, edge cases) and `docs/ARCHITECTURE.md` (archetype, routes/navigation framework, repository interfaces, API endpoints if any, auth/offline model).
2. If `docs/ARCHITECTURE.md` is missing, stop and recommend running `app-architecture` first.
3. Check `.agents/workflow-state.json` for `has_ui`, `has_backend`, and `app_archetype`.

> **Interactive Two-Gate Rule (Non-Negotiable — All Harnesses)**
> - **Gate 1 (UX & Flow Lock)**: NEVER draft `docs/FLOWS.md` in the same turn that you ask UX/flow questions. Set `steps["app-flows"].status = "in_progress"` and **END YOUR TURN IMMEDIATELY** to wait for the user's answers.
> - **Gate 2 (Review Lock)**: NEVER mark `steps["app-flows"].status = "done"` until the user explicitly approves the drafted `docs/FLOWS.md`.
> - **Explicit-Only Fast-Track**: Skip flow grilling ONLY if the user explicitly asks to proceed with defaults without questions.

## Step-by-Step Procedure

### Step 1 — Map Every Requirement to Surfaces & Flows

Audit every `FR-*` and edge case in `docs/SPEC.md` to ensure 100% coverage:

1. **Enumerate All Surfaces (`SCR-*`)**:
   - Every top-level page/screen, nested detail view, modal, drawer/bottom sheet, and standalone entry state (e.g., onboarding, sign-in, 404/error fallback).
   - Assign canonical IDs (`SCR-01-Dashboard`, `SCR-02-ItemDetail`, `SCR-03-CreateItemSheet`, ...) that will be reused 1:1 in `DESIGN.md`, `app-figcraft-design` frame names, and `docs/tasks/`.
   - For every screen, explicitly list **Required Interactive Controls** (e.g., searchable select, multi-select, date-range picker, data table, confirmation dialog, toast) so `app-design` knows every complex component it must specify!
   - For every screen, explicitly list **Required States** (loading skeleton, empty state with CTA, populated, inline validation error, load/save failure with retry, offline/read-only if applicable).
2. **Detail Per-Screen Functional Breakdown (IA Wireframe per `SCR-*`)**:
   - For every `SCR-*` in the inventory, specify **what lives on that screen** (purely functional/IA—no colors, fonts, or CSS):
     - **Page Regions / Sections** (e.g., Header + Primary CTA, Filter/Search Bar, KPI/Summary Strip, Main Table/Card List or Form Sections, Footer/Pagination).
     - **Displayed & Editable Data Fields** mapped directly from `docs/SPEC.md` entities (including column headers, badges, form fields, required/optional markers).
     - **Actions & Triggers** (every button, menu item, row action, or link and its exact target `SCR-*` or `FLW-*`).
     - **State-Specific Content** (exact empty-state intent + CTA, loading skeleton structure, error message + retry action).
3. **Design the Navigation Graph**:
   - Map primary navigation destinations, secondary flows, modal/sheet triggers, back/cancel behavior, deep links, and auth/onboarding redirects.
4. **Trace End-to-End User Journeys (`FLW-*`)**:
   - Cover every primary user task strictly from the **user-observable experience**: User Trigger → UI Interaction → Immediate Feedback (loading/disabled/optimistic) → Outcome (Success / Validation Error / Failure Recovery) → Resulting Screen & Visible State.
   - Do **NOT** duplicate technical architecture internals (repository adapter swaps, schema file paths, SQL queries, HTTP token-refresh protocols, or cache keys already owned by `docs/ARCHITECTURE.md`).
   - Explicitly specify **Branching & Recovery UX**: dirty-form unsaved changes warning, inline validation errors, empty search/filter results, failed save recovery (preserving user input), destructive action confirmation/undo, and session-expired redirect UX.
4. **Model Stateful Lifecycles**:
   - Add Mermaid `flowchart` or `stateDiagram-v2` diagrams for the global navigation map and any multi-step, branching, or stateful workflows (quote node labels containing special characters).

### Step 2 — Balanced Multi-Round Grilling (Resolve UX & Flow Ambiguities Before Writing)

Conduct a focused UX & interaction interview across **1–3 rounds** before drafting `docs/FLOWS.md`:

1. **Probe High-Impact UX Trade-Offs**:
   - Challenge navigation density, surface sprawl (too many fragmented screens vs. overloaded screens), and interaction friction:
     - e.g., Dedicated page vs. slide-over drawer vs. modal for create/edit flows?
     - e.g., Destructive actions via confirmation dialog vs. instant delete with Undo toast?
     - e.g., First-run empty workspace (guided onboarding vs. sample data vs. clean empty CTA)?
     - e.g., Unsaved form edits on navigation away, high-frequency keyboard/touch shortcuts, and visible offline/recovery UX?
   - If grilling reveals a missing functional requirement or business rule, flag it and **back-sync `docs/SPEC.md`** once agreed before locking `docs/FLOWS.md`.
2. **Question Format (3–5 Questions Per Round)**:
   - Ask **3–5 focused, concrete questions** per round. For each question, briefly explain **why it matters** and present **2–3 concrete options with trade-offs** (marking one `(Recommended)`). Never bundle unrelated decisions into a single *"Use these defaults?"* confirmation.
3. **Cross-Harness HARD STOP (Mandatory)**:
   - Set `steps["app-flows"].status = "in_progress"` in `.agents/workflow-state.json`.
   - **DO NOT write `docs/FLOWS.md` and DO NOT proceed to Step 3 in this turn.**
   - Use a native blocking question tool only if your harness pauses execution; otherwise output numbered markdown questions and **END YOUR TURN IMMEDIATELY**.
4. **Iterate Until Locked**:
   - After each user reply, check whether their choices open new navigation/state-transition questions; run a concise follow-up round (3–5 questions) and **HARD STOP** again if critical ambiguities remain.
5. **Fast-Track Mode (Explicit Opt-In Only)**:
   - Activate **only** if the user explicitly asks to skip UX questions and generate `docs/FLOWS.md` with your defaults.

### Step 3 — Draft `docs/FLOWS.md` (Only After UX Decisions Are Locked)

1. Read the template at [flows-template.md](./references/flows-template.md).
2. Write `docs/FLOWS.md` completely—ensuring:
   - Every `FR-*` from `docs/SPEC.md` is traced by at least one `SCR-*` and `FLW-*`.
   - Every `SCR-*` lists its required complex interactive controls and required UI states, AND has a complete **Per-Screen Functional Breakdown** (sections, fields, actions, and state-specific content).
   - Every `FLW-*` specifies both the happy path and concrete validation/error recovery paths.
   - Critical-Path E2E journeys are flagged clearly for downstream QA (`playwright-cli` / mobile E2E).
3. Keep `steps["app-flows"].status = "in_progress"` in `.agents/workflow-state.json` (**do NOT mark `"done"` yet**).

### Step 4 — Draft Review Gate (HARD STOP) & Approval State Update

1. Summarize the screen count (`SCR-*`), flow count (`FLW-*`), discovered complex interactive controls (feeding into `app-design`), and critical E2E journeys.
2. **HARD STOP — END YOUR TURN**: Ask the user to approve `docs/FLOWS.md` or request edits. **Do NOT mark `app-flows` as `"done"` in this turn.**
3. **On the next turn, only after explicit user approval** (or after applying requested edits and receiving approval):
   - Update `.agents/workflow-state.json` setting `steps["app-flows"].status = "done"`.
   - Deliver the Next Step Handoff below.

## Exit Criteria (Verification Checklist)

Before marking `app-flows: done`, verify:
- [ ] UX and flow trade-offs were explicitly confirmed by the user **before** drafting (unless user explicitly opted into Fast-Track).
- [ ] `docs/FLOWS.md` exists and follows [flows-template.md](./references/flows-template.md).
- [ ] 100% of `FR-*` requirements from `docs/SPEC.md` are mapped to `SCR-*` surfaces and `FLW-*` journeys.
- [ ] Every `SCR-*` has a canonical ID, route/trigger, required interactive controls list, required UI states list, and a **Per-Screen Functional Breakdown** (sections, displayed/editable fields, actions/targets, and state-specific content).
- [ ] Global Navigation Map (Mermaid) and complex journey/state diagrams are present and syntactically valid.
- [ ] Cross-cutting UX flows (empty first-run, destructive confirmation/undo, error recovery, auth/offline if applicable) are explicitly defined.
- [ ] Critical-Path E2E Verification Matrix is populated for downstream milestone QA.
- [ ] Zero redundancy with `docs/ARCHITECTURE.md` (no duplicated repository/Mock-vs-Real mechanics, DB schemas, API envelopes, or token-refresh/sync internals) and zero visual styling tokens (`docs/DESIGN.md`).
- [ ] The user explicitly reviewed and approved `docs/FLOWS.md`, and `.agents/workflow-state.json` is updated with `app-flows: done` (only after user approval).

## Next Step Handoff

Once verified, inform the user that `docs/FLOWS.md` is ready and recommend proceeding to **`app-design`** to produce `docs/DESIGN.md` (design tokens, layout shell, Component Reuse Matrix, and Complex Interactive Controls Quality Contract—informed directly by every `SCR-*` and control inventoried here).
