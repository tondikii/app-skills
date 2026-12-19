---
name: app-prd
description: >-
  Use when starting a new application or major product initiative to clarify
  product vision, target users, application archetype (web, mobile, desktop,
  local-only, or fullstack), scope boundaries, and success metrics, producing
  docs/PRD.md. Trigger when the user wants to define what to build, create a
  PRD, or begin step 1 of the application engineering workflow.
---

# App PRD Discovery & Authoring

Produce a crisp, decision-locked `docs/PRD.md` that serves as the Single Source of Truth (SSOT) for **why** the application exists, **who** it serves, **what** is in/out of scope, and **what kind of application** is being built.

## Scope & SSOT Boundaries

- **Owns**: Problem statement, target personas/users, value proposition, application archetype (`has_ui`, `has_backend`, target platforms, offline/local-first expectations), core capabilities (high-level), explicit non-goals, constraints, and measurable success criteria.
- **Does NOT own**: Detailed functional/edge-case specs (`docs/SPEC.md`), tech stack or folder structure (`docs/ARCHITECTURE.md`), screen-by-screen journeys (`docs/FLOWS.md`), or visual design tokens (`docs/DESIGN.md`). Keep technical prescriptions out unless the user states a hard business constraint (e.g., "must run completely offline on iOS with no server").

## Prerequisites

1. Inspect the workspace for any existing brief, notes, README, or prior `docs/PRD.md`.
2. Check if `.agents/workflow-state.json` exists. If `docs/PRD.md` already exists, ask whether the user wants to **refine/update** it or **start fresh** before overwriting.

## Step-by-Step Procedure

### Step 1 — Intake & Gap Analysis

Read everything the user already provided. Extract what is already clear and identify what is still ambiguous across these 6 dimensions:

1. **Problem & Core Value**: What specific pain or workflow does this solve, and why do existing tools fall short?
2. **Target Users & Context of Use**: Who uses it (solo user, team, roles/permissions), on which devices, and in what environment (online, offline, low-connectivity)?
3. **Application Archetype**:
   - Platform(s): Web, Mobile (iOS/Android), Desktop, CLI, or Hybrid?
   - Backend & Data Reality: Fullstack with remote backend/DB, Client-only web app (local storage / IndexedDB), Mobile app with local-only DB (SQLite/Realm), or Local-first with optional sync?
   - UI Surface: Visual UI app or headless/CLI/API?
4. **Core Capabilities (V1 / MVP)**: What are the 3–7 essential capabilities that make V1 genuinely useful?
5. **Explicit Non-Goals & Anti-Scope**: What looks tempting to build now but MUST be deferred out of V1 to keep scope tight?
6. **Constraints & Success Criteria**: Hard constraints (privacy/local-only, zero paid services, auth requirements, compliance, timeline) and how the user will judge that V1 succeeded.

### Step 2 — Interactive Grilling (Clarify Before Writing)

- **Default Mode (Interactive)**: Ask focused, high-leverage questions **only for unresolved dimensions**—never ask things the user already answered. Group questions cleanly (max 5–7 questions per round) and propose sensible defaults where helpful so the user can approve quickly.
- Challenge vague goals ("make it user-friendly", "support everything") by offering concrete scope trade-offs.
- **Fast-Track Mode**: If the user explicitly says to proceed with reasonable assumptions or already provided a comprehensive brief, state your assumptions explicitly in a brief summary and confirm before finalizing.

### Step 3 — Draft `docs/PRD.md`

1. Read the template at [prd-template.md](./references/prd-template.md).
2. Populate `docs/PRD.md` cleanly using concrete, verifiable language—no filler, no marketing fluff, no premature tech-stack lock-in.
3. Ensure the **Application Archetype & Capability Profile** table is completely filled out, because downstream skills (`app-architecture`, `app-flows`, `app-design`, `app-curate-skills`, `app-plan-milestones`) adapt directly from these flags.
4. Keep every capability and goal concise enough that `app-spec` can expand them into `FR-*`, `NFR-*`, and `BR-*` IDs without guessing.

### Step 4 — Review Gate & State Update

1. Present a concise summary of the locked decisions (archetype, V1 capabilities, non-goals, key assumptions) to the user and ask for confirmation or edits.
2. Once approved (or finalized in fast-track mode), create or update `.agents/workflow-state.json` setting:
   - `project_name`
   - `app_archetype`
   - `has_ui` (`true` / `false`)
   - `has_backend` (`true` / `false`)
   - `steps["app-prd"].status = "done"`

## Exit Criteria (Verification Checklist)

Before finishing, verify:
- [ ] `docs/PRD.md` exists and follows [prd-template.md](./references/prd-template.md).
- [ ] Application archetype (`platform`, `has_ui`, `has_backend`, `offline/data model`) is unambiguously defined.
- [ ] V1 Core Capabilities and Explicit Non-Goals are both concrete and non-overlapping.
- [ ] No premature implementation details (frameworks, database vendors, CSS libraries, folder trees) leaked in unless stated as a hard user constraint.
- [ ] `.agents/workflow-state.json` is updated with `app-prd: done`.

## Next Step Handoff

Once verified, inform the user that `docs/PRD.md` is ready and recommend proceeding to **`app-spec`** to produce `docs/SPEC.md`.
