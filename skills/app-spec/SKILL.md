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
3. Check `.agents/workflow-state.json` and whether `docs/SPEC.md` already exists. If it exists, confirm whether to refine or replace it.

## Step-by-Step Procedure

### Step 1 — Decompose PRD Capabilities & Surface Ambiguities

For every V1 Core Capability in `docs/PRD.md`, systematically uncover what is underspecified across 6 lenses:

1. **Core Behaviors & Inputs/Outputs**: Exact actions a user or system can take, required vs. optional fields, validation limits, sorting/filtering/search expectations.
2. **Domain Entities & Invariants (`BR-*`)**: Key conceptual entities, relationships, uniqueness rules, lifecycle states (e.g., `draft → active → archived`), and calculations/formulas.
3. **Access & Ownership Rules**: Single-user local vs. authenticated roles, what each role can view/create/edit/delete.
4. **Edge Cases & Failure Modes**: Empty states, duplicate submissions, invalid/corrupt inputs, deletion cascades, large datasets, timezone/locale handling, offline/network loss (matching the PRD archetype).
5. **Non-Functional Targets (`NFR-*`)**: Responsiveness/latency targets, accessibility baseline (e.g., keyboard nav, WCAG AA for UI apps), security/privacy expectations (local encryption, auth session rules, data export/deletion), and platform/browser/OS support.
6. **Integration Boundaries**: Any external APIs, webhooks, imports/exports (CSV, JSON, PDF), notifications, or device hardware (camera, files, clipboard) implied by the PRD.

### Step 2 — Interactive Grilling (Lock Ambiguous Decisions)

- Ask targeted, concrete questions **only where real ambiguity or trade-offs exist** (max 5–7 grouped questions per round), proposing a recommended default for each so the user can respond fast.
- Explicitly call out any hidden scope creep: if a requested detail contradicts `docs/PRD.md` Non-Goals or changes the App Archetype (e.g., adding multi-user sync to a local-only app), ask the user to confirm and **back-sync `docs/PRD.md`** + `.agents/workflow-state.json` before locking `docs/SPEC.md`.
- **Fast-Track Mode**: If the user wants reasonable defaults locked automatically, list the key specification assumptions explicitly for a quick approval pass.

### Step 3 — Draft `docs/SPEC.md`

1. Read the template at [spec-template.md](./references/spec-template.md).
2. Assign stable, sequential canonical IDs:
   - `FR-001`, `FR-002`, ... for Functional Requirements
   - `BR-001`, `BR-002`, ... for Business / Domain Rules
   - `NFR-001`, `NFR-002`, ... for Non-Functional Requirements
3. Every `FR-*` MUST include **verifiable Acceptance Criteria** (Given / When / Then or crisp pass/fail assertions) that QA subagents and automated tests can later verify directly.
4. Every `FR-*` MUST trace back to a V1 Core Capability in `docs/PRD.md`—do not silently invent unapproved features.
5. Adapt sections to the App Archetype (e.g., omit multi-tenant RBAC if single-user local; emphasize offline persistence & conflict rules if local-first).

### Step 4 — Review Gate & State Update

1. Summarize the requirement counts (`FR`, `BR`, `NFR`), key locked edge cases, and any back-synced PRD changes. Ask the user to approve or request edits.
2. Update `.agents/workflow-state.json` setting `steps["app-spec"].status = "done"`.

## Exit Criteria (Verification Checklist)

Before finishing, verify:
- [ ] `docs/SPEC.md` exists and follows [spec-template.md](./references/spec-template.md).
- [ ] Every V1 Core Capability from `docs/PRD.md` is covered by one or more `FR-*` items.
- [ ] Every `FR-*` has concrete, testable acceptance criteria (no vague wording like "works well" or "is fast").
- [ ] Business rules (`BR-*`), non-functional targets (`NFR-*`), and edge cases/failure modes are explicitly documented.
- [ ] No premature tech-stack, database DDL, or CSS/component implementation details leaked in.
- [ ] Any scope/archetype changes discovered during grilling were back-synced to `docs/PRD.md`.
- [ ] `.agents/workflow-state.json` is updated with `app-spec: done`.

## Next Step Handoff

Once verified, inform the user that `docs/SPEC.md` is ready and recommend proceeding to **`app-architecture`** to produce `docs/ARCHITECTURE.md` (including tech stack, UI primitive layer, canonical folder structure, reusability policy, and engineering standards).
