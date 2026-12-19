---
name: app-spec
description: >-
  Step 2 of the app workflow. Use after docs/PRD.md is ready (even from a
  minimal prompt like "create spec" or "continue") to translate V1 capabilities
  into testable functional requirements (FR-*), business rules (BR-*),
  non-functional targets (NFR-*), logical entities, and domain edge cases in
  docs/SPEC.md.
---

# App Functional & Non-Functional Specification

Transform `docs/PRD.md` into an unambiguous, testable `docs/SPEC.md` eliminating behavioral guesswork before architecture, flows, and design begin.

## Scope Boundaries

- **Owns**: Logical domain entities & relationships, business rules/invariants (`BR-*`), functional requirements (`FR-*`) with Given/When/Then acceptance criteria, access/permission matrix (if multi-user), domain edge cases & failure rules, non-functional targets (`NFR-*`), external integrations & data portability.
- **Excludes**: Tech stack, DB DDL, folder structure (`docs/ARCHITECTURE.md`), screen layouts/UI states/user journeys (`docs/FLOWS.md`), visual design/controls (`docs/DESIGN.md`). Keep requirements implementation-agnostic unless constrained in `docs/PRD.md`.

## Interaction & Hard-Stop Rules

- **Gap-Sensitive & Minimal-Prompt Friendly**: Works seamlessly from *"lanjut spec"*. Audit `docs/PRD.md` deeply and surface **every** ambiguous business rule, lifecycle transition, calculation, permission boundary, or failure rule before drafting (skip ONLY on explicit user fast-track).
- **Harness-Optimal UX**: Use the harness's native interactive question tool (e.g., `ask_question`, `AskUserQuestion`) with brief "why it matters" context and `(Recommended)` first; use numbered `a/b/c` markdown + quick-reply hint only if no interactive tool exists.
- **Strict Hard Stop**: Whenever asking questions or presenting a draft for review, **stop immediately**—do NOT write `docs/SPEC.md` or advance in the same turn.
- **State Discipline**: Keep `steps["app-spec"].status = "in_progress"` until explicit user approval; mark `"done"` only after approval.

## Procedure

### Step 1 — Prerequisites & Behavioral Gap Audit

1. Read `docs/PRD.md` completely (archetype, V1 capabilities, non-goals, constraints). If missing, stop and recommend running `app-prd` first.
2. If `docs/SPEC.md` already exists, ask whether to **refine** or **replace** and **HARD STOP**.
3. For every V1 capability in `docs/PRD.md`, inspect all 6 behavioral lenses to uncover underspecified decisions:
   - **Inputs/Outputs & Actions**: Required vs. optional fields, validation bounds, search/filter/sort rules.
   - **Entities & Invariants (`BR-*`)**: Conceptual entities, uniqueness, lifecycle states (`draft → active → archived`), formulas/rounding, void/cancel/undo semantics.
   - **Access & Ownership**: Role permissions and explicit restrictions (skip if single-user local).
   - **Domain Edge Cases & Failure Rules**: Duplicates, invalid inputs, deletion cascades, quota/limit enforcement, concurrency/offline conflicts, large-dataset behavior.
   - **Non-Functional Targets (`NFR-*`)**: Latency/performance, reliability/persistence, security/privacy, a11y baseline (if `has_ui: true`), locale/timezone/currency rules.
   - **Integrations & Portability**: External APIs, webhooks, imports/exports (CSV/JSON/PDF), notifications, device hardware.

### Step 2 — Adaptive Specification Grilling (Gate 1 — HARD STOP)

1. **Target 1 crisp round**: batch **all** unlocked high-leverage behavioral ambiguities (up to 5–6 items) at once—never trickle across 3 turns, never re-ask `PRD.md` facts, and never bundle unrelated choices into *"Use defaults?"*. Run Round 2 **only** if replies expose a genuine new ambiguity. If zero critical forks remain, draft straight to Gate 2.
2. **Scope-Creep Guard & Back-Sync**: If a user answer contradicts `docs/PRD.md` Non-Goals or alters the App Archetype, confirm explicitly and **back-sync `docs/PRD.md`** + `.agents/workflow-state.json` before locking `docs/SPEC.md`.
3. Set `steps["app-spec"].status = "in_progress"`, present questions via Harness-Optimal UX, and **HARD STOP**.

### Step 3 — Draft `docs/SPEC.md`

1. Read [spec-template.md](./references/spec-template.md) and author `docs/SPEC.md` with stable sequential IDs (`FR-001`, `BR-001`, `NFR-001`).
2. Ensure **100% of PRD V1 capabilities** map to `FR-*` items (zero unapproved scope creep), and every `FR-*` has verifiable Given/When/Then acceptance criteria (no vague terms like "fast" or "works well").
3. Mark inapplicable sections concisely `N/A` per `docs/PRD.md` archetype. Keep `steps["app-spec"].status = "in_progress"`.

### Step 4 — Review Gate (Gate 2 — HARD STOP) & Handoff

1. Summarize in a **scannable 5–8 line brief** (`FR`/`BR`/`NFR` counts, key rules/edge cases, any PRD back-sync); ask to approve or edit via Harness-Optimal UX. **HARD STOP.**
2. **After explicit approval**:
   - Verify: 100% PRD coverage, testable ACs on every `FR-*`, zero tech-stack/UI leaks, any scope deltas back-synced to `docs/PRD.md`, `.agents/workflow-state.json` updated to `steps["app-spec"].status = "done"`.
   - Recommend proceeding to **`app-architecture`** (`docs/ARCHITECTURE.md`).
