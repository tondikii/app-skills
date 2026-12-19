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
2. Check if `.agents/workflow-state.json` exists. If `docs/PRD.md` already exists, **STOP and ask** whether the user wants to **refine/update** it or **start fresh** before overwriting.

> **Interactive Two-Gate Rule (Non-Negotiable — All Harnesses)**
> - **Gate 1 (Discovery Lock)**: NEVER draft `docs/PRD.md` in the same turn that you ask discovery questions. Ask your questions, keep `steps["app-prd"].status = "in_progress"` (if state file exists), and **END YOUR TURN IMMEDIATELY** to wait for the user's reply.
> - **Gate 2 (Review Lock)**: NEVER mark `steps["app-prd"].status = "done"` until the user explicitly approves the drafted `docs/PRD.md`.
> - **Explicit-Only Fast-Track**: Skip discovery ONLY if the user *explicitly* instructs you to skip questions and generate with defaults. A long or detailed initial brief is **NOT** Fast-Track.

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

### Step 2 — Balanced Multi-Round Grilling (Clarify & Stress-Test Before Writing)

Conduct a structured, interactive product interview across **1–3 focused rounds** until all high-impact ambiguities and blind spots are genuinely resolved:

1. **Challenge & Stress-Test (Do Not Just Rubber-Stamp the Brief)**:
   - Even when the user provides a detailed prompt, actively probe hidden trade-offs: potential MVP scope bloat (what can be cut or deferred to V2?), persona/role redundancy (e.g., collapsing overlapping staff roles into fewer design personas), real-world operational edge cases, monetization/tier cutlines, and unclear success metrics.
   - Never ask things the user already answered unambiguously, and **never** collapse multiple distinct decisions into a single *"Use these defaults?"* rubber-stamp question.
2. **Question Format (3–5 Questions Per Round)**:
   - Group **3–5 focused, high-leverage questions** per round.
   - For each question, briefly explain **why it matters** and present **2–3 concrete options with trade-offs** (marking one `(Recommended)`).
3. **Cross-Harness HARD STOP (Mandatory)**:
   - **DO NOT write `docs/PRD.md` and DO NOT proceed to Step 3 in this turn.**
   - Use a native blocking question tool only if your harness pauses execution for user input; if unavailable or non-blocking (e.g., Codex default agent mode), write numbered markdown questions and **END YOUR TURN IMMEDIATELY**.
   - Update `.agents/workflow-state.json` (if present) to `steps["app-prd"].status = "in_progress"` — never `"done"`.
4. **Iterate Until Locked (Follow-Up Rounds)**:
   - Once the user replies, check whether their answers surface new implications, contradictions, or remaining high-impact gaps.
   - If critical ambiguities remain, ask a concise follow-up round (3–5 questions) and **HARD STOP** again. Proceed to Step 3 only when the core scope, archetype, personas, and non-goals are locked.
5. **Fast-Track Mode (Explicit Opt-In Only)**:
   - Activate **only** if the user explicitly asks to skip discovery (e.g., *"skip questions, use your defaults and write the PRD now"*). State every assumption explicitly in the draft summary for Gate 2 review.

### Step 3 — Draft `docs/PRD.md` (Only After Discovery Is Locked)

1. Read the template at [prd-template.md](./references/prd-template.md).
2. Populate `docs/PRD.md` cleanly using concrete, verifiable language—no filler, no marketing fluff, no premature tech-stack lock-in.
3. Ensure the **Application Archetype & Capability Profile** table is completely filled out, because downstream skills (`app-architecture`, `app-flows`, `app-design`, `app-curate-skills`, `app-plan-milestones`) adapt directly from these flags.
4. Keep every capability and goal concise enough that `app-spec` can expand them into `FR-*`, `NFR-*`, and `BR-*` IDs without guessing.
5. Create or update `.agents/workflow-state.json` setting `project_name`, `app_archetype`, `has_ui`, `has_backend`, and `steps["app-prd"].status = "in_progress"` (**do NOT mark `"done"` yet**).

### Step 4 — Draft Review Gate (HARD STOP) & Approval State Update

1. Present a concise summary of the drafted `docs/PRD.md` (archetype, personas, V1 capabilities, explicit non-goals, deferred decisions, and any assumptions).
2. **HARD STOP — END YOUR TURN**: Ask the user to approve `docs/PRD.md` or request edits. **Do NOT mark `app-prd` as `"done"` in this turn.**
3. **On the next turn, only after explicit user approval** (or after applying requested edits and receiving approval):
   - Update `.agents/workflow-state.json` setting `steps["app-prd"].status = "done"`.
   - Deliver the Next Step Handoff below.

## Exit Criteria (Verification Checklist)

Before marking `app-prd: done`, verify:
- [ ] Discovery grilling was completed across the needed rounds with actual user answers received **before** drafting (unless user explicitly opted into Fast-Track).
- [ ] `docs/PRD.md` exists and follows [prd-template.md](./references/prd-template.md).
- [ ] Application archetype (`platform`, `has_ui`, `has_backend`, `offline/data model`) is unambiguously defined.
- [ ] V1 Core Capabilities and Explicit Non-Goals are both concrete and non-overlapping.
- [ ] No premature implementation details (frameworks, database vendors, CSS libraries, folder trees) leaked in unless stated as a hard user constraint.
- [ ] The user explicitly reviewed and approved `docs/PRD.md`.
- [ ] `.agents/workflow-state.json` is updated with `app-prd: done` (only after user approval).

## Next Step Handoff

Once verified, inform the user that `docs/PRD.md` is ready and recommend proceeding to **`app-spec`** to produce `docs/SPEC.md`.
