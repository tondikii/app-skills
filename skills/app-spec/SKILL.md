---
name: app-spec
description: >-
  Use after docs/PRD.md is ready to translate product capabilities into
  testable functional requirements (FR-*), non-functional requirements (NFR-*),
  business rules (BR-*), edge cases, and acceptance criteria in docs/SPEC.md.
  Trigger when the user asks to write a technical/functional spec, define
  requirements and edge cases, or proceed to step 2 of the application workflow.
---

# App Functional & Non-Functional Specification

Transform `docs/PRD.md` into an unambiguous, testable `docs/SPEC.md` that eliminates requirement guesswork before architecture, flows, and design begin.

## Scope & SSOT Boundaries

- **Owns**: Functional requirements (`FR-001`, ...), non-functional requirements (`NFR-001`, ...), business/domain rules (`BR-001`, ...), logical domain entities & invariants, permission/access matrix (if multi-user), concrete edge cases & failure behaviors, and verifiable acceptance criteria.
- **Does NOT own**: Tech stack, database vendor/DDL, folder structure, or coding rules (`docs/ARCHITECTURE.md`), screen-by-screen journeys (`docs/FLOWS.md`), or visual design/component styling (`docs/DESIGN.md`). Keep requirements implementation-agnostic unless constrained by `docs/PRD.md`.

## Prerequisites

1. Read `docs/PRD.md` completely (especially Section 3 Application Archetype, Section 5 V1 Core Capabilities, Section 6 Non-Goals, and Section 7 Constraints).
2. If `docs/PRD.md` is missing, stop and recommend running `app-prd` first (unless the user explicitly asks to skip it).
3. Check `.agents/workflow-state.json` and whether `docs/SPEC.md` already exists. If it exists, **STOP and confirm** whether to refine or replace it before editing.

> **Interactive Two-Gate Rule (Non-Negotiable — All Harnesses)**
> - **Gate 1 (Discovery Lock)**: NEVER write `docs/SPEC.md` in the same turn that you ask specification questions. Keep `steps["app-spec"].status = "in_progress"` and **END YOUR TURN IMMEDIATELY** to wait for the user's answers.
> - **Gate 2 (Review Lock)**: NEVER mark `steps["app-spec"].status = "done"` until the user explicitly approves the drafted `docs/SPEC.md`.
> - **Explicit-Only Fast-Track**: Skip grilling ONLY if the user explicitly asks to proceed with defaults without questions.

## Step-by-Step Procedure

### Step 1 — Decompose PRD Capabilities & Surface Ambiguities

For every V1 Core Capability in `docs/PRD.md`, systematically uncover what is underspecified across 6 lenses:

1. **Core Behaviors & Inputs/Outputs**: Exact actions a user or system can take, required vs. optional fields, validation limits, sorting/filtering/search expectations.
2. **Domain Entities & Invariants (`BR-*`)**: Key conceptual entities, relationships, uniqueness rules, lifecycle states (e.g., `draft → active → archived`), and calculations/formulas.
3. **Access & Ownership Rules**: Single-user local vs. authenticated roles, what each role can view/create/edit/delete.
4. **Edge Cases & Failure Modes**: Empty states, duplicate submissions, invalid/corrupt inputs, deletion cascades, large datasets, timezone/locale handling, offline/network loss (matching the PRD archetype).
5. **Non-Functional Targets (`NFR-*`)**: Responsiveness/latency targets, accessibility baseline (e.g., keyboard nav, WCAG AA for UI apps), security/privacy expectations (local encryption, auth session rules, data export/deletion), and platform/browser/OS support.
6. **Integration Boundaries**: Any external APIs, webhooks, imports/exports (CSV, JSON, PDF), notifications, or device hardware (camera, files, clipboard) implied by the PRD.

### Step 2 — Balanced Multi-Round Grilling (Lock Edge Cases & Domain Rules Before Writing)

Conduct a focused specification interview across **1–3 rounds** until all high-impact domain rules, edge cases, and failure behaviors are unambiguously locked:

1. **Probe Hidden Complexity & Trade-Offs**:
   - Surface real behavioral forks that `docs/PRD.md` leaves open: exact calculation/rounding rules, entity lifecycle transitions, cancellation/void/undo semantics, partial/split operations, downgrade/limit enforcement, permission boundaries, offline conflict/expiration windows, and failure/recovery rules.
   - Explicitly call out any hidden scope creep: if a requested detail contradicts `docs/PRD.md` Non-Goals or changes the App Archetype, ask the user to confirm and **back-sync `docs/PRD.md`** + `.agents/workflow-state.json` before locking `docs/SPEC.md`.
2. **Question Format (3–5 Questions Per Round)**:
   - Ask **3–5 sharp, concrete questions** per round.
   - For each question, explain **why it matters** and present **2–3 concrete options with trade-offs** (marking one `(Recommended)`). Never bundle unrelated decisions into a single *"Use these defaults?"* confirmation.
3. **Cross-Harness HARD STOP (Mandatory)**:
   - Set `steps["app-spec"].status = "in_progress"` in `.agents/workflow-state.json`.
   - **DO NOT create or edit `docs/SPEC.md` and DO NOT proceed to Step 3 in this turn.**
   - Use a native blocking question tool only if your harness pauses execution; otherwise output numbered markdown questions and **END YOUR TURN IMMEDIATELY**.
4. **Iterate Until Locked**:
   - After the user answers Round 1, check whether their choices create new edge cases or leave critical `BR-*`/`NFR-*` trade-offs open. If so, run a focused follow-up round (3–5 questions) and **HARD STOP** again before moving to Step 3.
5. **Fast-Track Mode (Explicit Opt-In Only)**:
   - Activate **only** if the user explicitly asks to lock defaults automatically without questions. List all assumed defaults prominently in Gate 2 review.

### Step 3 — Draft `docs/SPEC.md` (Only After Discovery Is Locked)

1. Read the template at [spec-template.md](./references/spec-template.md).
2. Assign stable, sequential canonical IDs:
   - `FR-001`, `FR-002`, ... for Functional Requirements
   - `BR-001`, `BR-002`, ... for Business / Domain Rules
   - `NFR-001`, `NFR-002`, ... for Non-Functional Requirements
3. Every `FR-*` MUST include **verifiable Acceptance Criteria** (Given / When / Then or crisp pass/fail assertions) that QA subagents and automated tests can later verify directly.
4. Every `FR-*` MUST trace back to a V1 Core Capability in `docs/PRD.md`—do not silently invent unapproved features.
5. Adapt sections to the App Archetype (e.g., omit multi-tenant RBAC if single-user local; emphasize offline persistence & conflict rules if local-first).
6. Keep `steps["app-spec"].status = "in_progress"` in `.agents/workflow-state.json` (**do NOT mark `"done"` yet**).

### Step 4 — Draft Review Gate (HARD STOP) & Approval State Update

1. Summarize the requirement counts (`FR`, `BR`, `NFR`), key locked business rules/edge cases, deferred decisions, and any back-synced PRD changes.
2. **HARD STOP — END YOUR TURN**: Ask the user to approve `docs/SPEC.md` or request edits. **Do NOT mark `app-spec` as `"done"` in this turn.**
3. **On the next turn, only after explicit user approval** (or after applying requested edits and receiving approval):
   - Update `.agents/workflow-state.json` setting `steps["app-spec"].status = "done"`.
   - Deliver the Next Step Handoff below.

## Exit Criteria (Verification Checklist)

Before marking `app-spec: done`, verify:
- [ ] Discovery grilling was completed with actual user answers received **before** drafting (unless user explicitly opted into Fast-Track).
- [ ] `docs/SPEC.md` exists and follows [spec-template.md](./references/spec-template.md).
- [ ] Every V1 Core Capability from `docs/PRD.md` is covered by one or more `FR-*` items.
- [ ] Every `FR-*` has concrete, testable acceptance criteria (no vague wording like "works well" or "is fast").
- [ ] Business rules (`BR-*`), non-functional targets (`NFR-*`), and edge cases/failure modes are explicitly documented.
- [ ] No premature tech-stack, database DDL, or CSS/component implementation details leaked in.
- [ ] Any scope/archetype changes discovered during grilling were back-synced to `docs/PRD.md`.
- [ ] The user explicitly reviewed and approved `docs/SPEC.md`.
- [ ] `.agents/workflow-state.json` is updated with `app-spec: done` (only after user approval).

## Next Step Handoff

Once verified, inform the user that `docs/SPEC.md` is ready and recommend proceeding to **`app-architecture`** to produce `docs/ARCHITECTURE.md` (including tech stack, UI primitive layer, canonical folder structure, reusability policy, and engineering standards).
