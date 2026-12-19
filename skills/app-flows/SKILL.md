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

### Step 2 — Interactive Grilling (Resolve UX & Flow Ambiguities)

- Surface any UX or interaction ambiguities found while mapping flows (max 5–6 concise questions with recommended defaults):
  - e.g., Should creation/editing happen in a dedicated page, slide-over drawer, or modal?
  - e.g., Should destructive actions use a confirmation dialog or instant delete with Undo toast?
  - e.g., What should the first-run empty workspace look like (guided onboarding vs. sample data vs. clean empty CTA)?
  - e.g., How should unsaved form edits behave on navigation away?
- If grilling reveals a missing functional requirement or business rule, **back-sync `docs/SPEC.md`** before locking `docs/FLOWS.md`.

### Step 3 — Draft `docs/FLOWS.md`

1. Read the template at [flows-template.md](./references/flows-template.md).
2. Write `docs/FLOWS.md` completely—ensuring:
   - Every `FR-*` from `docs/SPEC.md` is traced by at least one `SCR-*` and `FLW-*`.
   - Every `SCR-*` lists its required complex interactive controls and required UI states, AND has a complete **Per-Screen Functional Breakdown** (sections, fields, actions, and state-specific content).
   - Every `FLW-*` specifies both the happy path and concrete validation/error recovery paths.
   - Critical-Path E2E journeys are flagged clearly for downstream QA (`playwright-cli` / mobile E2E).

### Step 4 — Review Gate & State Update

1. Summarize the screen count (`SCR-*`), flow count (`FLW-*`), discovered complex interactive controls (feeding into `app-design`), and critical E2E journeys for user approval.
2. Update `.agents/workflow-state.json` setting `steps["app-flows"].status = "done"`.

## Exit Criteria (Verification Checklist)

Before finishing, verify:
- [ ] `docs/FLOWS.md` exists and follows [flows-template.md](./references/flows-template.md).
- [ ] 100% of `FR-*` requirements from `docs/SPEC.md` are mapped to `SCR-*` surfaces and `FLW-*` journeys.
- [ ] Every `SCR-*` has a canonical ID, route/trigger, required interactive controls list, required UI states list, and a **Per-Screen Functional Breakdown** (sections, displayed/editable fields, actions/targets, and state-specific content).
- [ ] Global Navigation Map (Mermaid) and complex journey/state diagrams are present and syntactically valid.
- [ ] Cross-cutting UX flows (empty first-run, destructive confirmation/undo, error recovery, auth/offline if applicable) are explicitly defined.
- [ ] Critical-Path E2E Verification Matrix is populated for downstream milestone QA.
- [ ] Zero redundancy with `docs/ARCHITECTURE.md` (no duplicated repository/Mock-vs-Real mechanics, DB schemas, API envelopes, or token-refresh/sync internals) and zero visual styling tokens (`docs/DESIGN.md`).
- [ ] `.agents/workflow-state.json` is updated with `app-flows: done`.

## Next Step Handoff

Once verified, inform the user that `docs/FLOWS.md` is ready and recommend proceeding to **`app-design`** to produce `docs/DESIGN.md` (design tokens, layout shell, Component Reuse Matrix, and Complex Interactive Controls Quality Contract—informed directly by every `SCR-*` and control inventoried here).
