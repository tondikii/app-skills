---
name: app-flows
description: >-
  Step 4 of the app workflow. Use after docs/ARCHITECTURE.md is ready (and
  BEFORE docs/DESIGN.md, even from a minimal prompt like "map flows" or
  "continue") to define the canonical screen/surface inventory (SCR-*),
  per-screen functional breakdown, global navigation map, user-observable
  journeys (FLW-*), required states, complex UI controls, and critical-path E2E
  matrix in docs/FLOWS.md.
---

# App User Journeys, Screen Inventory & Interaction Flows

Translate `docs/SPEC.md` and `docs/ARCHITECTURE.md` into `docs/FLOWS.md` **before** visual design begins—inventorying every screen, modal, drawer, required complex control, state transition, and recovery UX so `app-design`, `app-figcraft-design`, and `app-plan-milestones` never guess or miss surfaces.

*(For headless/CLI/API apps where `has_ui: false`, map a **Command / Endpoint Surface Inventory** (`SCR-*`) and invocation/error flows instead of visual screens.)*

## Scope Boundaries

- **Owns**: Global navigation map (Mermaid), canonical `SCR-*` inventory (routes, guards, required complex controls, required UI states), Per-Screen Functional Breakdown (regions, displayed/editable fields, actions → target `SCR-*`/`FLW-*`, state-specific content), user-observable `FLW-*` journeys & recovery UX, user-facing state machines (`stateDiagram-v2`), cross-cutting UX (first-run, destructive confirm/undo, unsaved edits, offline/session UX), Critical-Path E2E matrix.
- **Excludes (Zero Redundancy)**: Technical internals (`docs/ARCHITECTURE.md`: repository swaps, SQL, API envelopes, token-refresh/sync protocols—never restate), visual tokens/styling/CSS (`docs/DESIGN.md`), requirement definitions (`docs/SPEC.md`).

## Interaction & Hard-Stop Rules

- **Gap-Sensitive & Minimal-Prompt Friendly**: Works from *"lanjut flows"*. Audit `SPEC.md` for every UX/navigation/recovery fork before drafting (skip ONLY on explicit user fast-track).
- **Harness-Optimal UX**: Use the harness's native interactive question tool (e.g., `ask_question`, `AskUserQuestion`) with brief "why it matters" context and `(Recommended)` first (or numbered `a/b/c` markdown + quick-reply hint if no interactive tool exists).
- **Strict Hard Stop**: Whenever asking questions or presenting a draft for review, **stop immediately**—do NOT write `docs/FLOWS.md` or advance in the same turn.
- **State Discipline**: Keep `steps["app-flows"].status = "in_progress"` until explicit user approval; mark `"done"` only after approval.

## Procedure

### Step 1 — Prerequisites & 100% `FR-*` Surface Audit

1. Read `docs/SPEC.md` (`FR-*`, `BR-*`, edge cases), `docs/ARCHITECTURE.md` (archetype, router, auth/offline model), and `.agents/workflow-state.json` (`has_ui`, `has_backend`). If `docs/ARCHITECTURE.md` is missing, stop and recommend `app-architecture` first.
2. Map every `FR-*` to canonical surfaces (`SCR-01-Dashboard`, `SCR-02-CreateItem`, ...) and journeys (`FLW-01`, ...), listing every **Required Complex Control** (Select, Combobox, DatePicker, Dialog, Drawer, Table, Toast) and **Required State** (loading, empty, populated, filtered-empty, validation error, load/save failure, offline) per screen.
3. Identify high-impact UX forks still undecided:
   - Create/edit surface pattern (dedicated page vs. slide-over drawer vs. modal) and screen consolidation vs. split.
   - Destructive action UX (confirm dialog vs. instant delete + Undo toast).
   - First-run empty workspace (guided onboarding vs. sample data vs. clean empty CTA).
   - Unsaved dirty-form protection, bulk actions, keyboard/touch shortcuts, and visible offline/session-expiry UX.

### Step 2 — Adaptive UX Grilling (Gate 1 — HARD STOP)

1. Ask **3–5 highest-leverage UX & flow trade-offs per round** across **1–2 rounds** via Harness-Optimal UX (never re-ask choices already settled in `PRD.md`/`SPEC.md`).
2. If grilling reveals a missing requirement or business rule, confirm and **back-sync `docs/SPEC.md`** before locking `docs/FLOWS.md`.
3. Set `steps["app-flows"].status = "in_progress"`, ask Round 1, and **HARD STOP**. Run a follow-up round only if replies open new flow ambiguities.

### Step 3 — Draft `docs/FLOWS.md`

1. Read [flows-template.md](./references/flows-template.md) and write `docs/FLOWS.md` cleanly:
   - 100% of `FR-*` covered by at least one `SCR-*` and `FLW-*`.
   - Every `SCR-*` has required complex controls, required states, AND a **Per-Screen Functional Breakdown** (pure IA—no colors/fonts/CSS).
   - Every `FLW-*` describes strictly **user-observable** steps, feedback, validation, cancel, and error recovery UX (quote special characters in Mermaid labels).
   - Populate the **Critical-Path E2E Verification Matrix** flagging target milestones and interactive controls to click open in QA.
2. Keep `steps["app-flows"].status = "in_progress"`.

### Step 4 — Review Gate (Gate 2 — HARD STOP) & Handoff

1. Summarize `SCR-*` count, `FLW-*` count, complex controls discovered (feeding `app-design`), and critical E2E journeys; ask for approval or edits via Harness-Optimal UX. **HARD STOP.**
2. **After explicit approval**:
   - Verify: 100% `FR-*` mapped, Per-Screen IA complete, valid Mermaid diagrams, zero `ARCHITECTURE.md`/`DESIGN.md` overlap, `.agents/workflow-state.json` updated to `steps["app-flows"].status = "done"`.
   - Recommend proceeding to **`app-design`** (`docs/DESIGN.md`) — or skip directly to **`app-curate-skills`** if `has_ui: false`.
