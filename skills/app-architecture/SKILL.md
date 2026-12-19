---
name: app-architecture
description: >-
  Use after docs/SPEC.md is ready to define the adaptive system architecture,
  Mermaid system/flow/ERD diagrams, tech stack, database schema & migration
  strategy, API/integration/storage contracts, UI primitive layer, stack-adapted
  folder structure (FE/BE/Mobile/Desktop/CLI/Monorepo), DRY & cross-cutting
  standards, deployment/local-dev topology, testing pyramid, automated tooling,
  and ADRs in docs/ARCHITECTURE.md. Trigger when the user asks to design the
  architecture, database schema, stack, or folder structure, or proceed to
  step 3 of the application workflow.
---

# App System & Codebase Architecture

Translate `docs/PRD.md` and `docs/SPEC.md` into an authoritative, diagram-backed `docs/ARCHITECTURE.md` that governs **both** the runtime system architecture (topology, database ERD, runtime/request flows, API/storage/integration contracts, deployment constraints, observability) and the codebase engineering standards (stack-adapted modular folder structure, dependency boundaries, proper UI primitives, DRY reuse, cross-cutting conventions, and mechanically enforced quality tooling).

## Scope & SSOT Boundaries

- **Owns**:
  - System topology & runtime architecture (Mermaid system topology + runtime/request/data lifecycle flowchart + conditional auth/sync/job sequence diagrams)
  - Tech stack, key libraries, and UI component/primitive library lock
  - Detailed database & persistence design (Mermaid `erDiagram`, physical tables/collections, keys, indexes, constraints, query/transaction/WAL rules, migration & seed strategy, swappable Mock → Real repository contract)
  - API / transport contract, external integration adapters, file/media storage, realtime/background jobs (when applicable)
  - Stack-adapted canonical modular folder structure (FE, BE, Fullstack, Mobile, Desktop, CLI, JS/TS Monorepo, or Polyglot Monorepo) & unidirectional dependency rules
  - DRY/reusability policy, cross-cutting conventions (IDs, timestamps/timezones, money precision, pagination, nullability), coding/typing/error/state standards
  - Environment/config schema, local dev bootstrap, build/runtime/deployment constraints, observability, security, caching/sync, testing pyramid, automated lint/format/typecheck/test tooling, and ADRs (`ADR-*`)
- **Does NOT own**:
  - Product scope & non-goals (`docs/PRD.md`)
  - Functional/edge-case requirement definitions (`docs/SPEC.md`)
  - Screen-by-screen user journeys, UI navigation flows, and screen states (`docs/FLOWS.md`) — keep `ARCHITECTURE.md` diagrams strictly at the **system, runtime, request, data, auth, and sync** level
  - Visual design tokens & detailed UI control anatomy (`docs/DESIGN.md`)

## Prerequisites

1. Read `docs/PRD.md` (especially Section 3 Application Archetype) and `docs/SPEC.md` (entities, `FR-*`, `BR-*`, `NFR-*`, external integrations & data portability).
2. If `docs/SPEC.md` is missing, stop and recommend running `app-spec` first.
3. Inspect the workspace to detect whether this is a **greenfield** or **existing** repository (check `package.json`, `pnpm-workspace.yaml`, `turbo.json`, `pubspec.yaml`, `pyproject.toml`, `go.mod`, `Cargo.toml`, `composer.json`, `src-tauri/`, etc.) and respect existing stack constraints unless a migration is approved.

> **Interactive Two-Gate Rule (Non-Negotiable — All Harnesses)**
> - **Gate 1 (Architecture Trade-Off Lock)**: NEVER draft `docs/ARCHITECTURE.md` in the same turn that you propose your stack/architecture and ask questions. Set `steps["app-architecture"].status = "in_progress"` and **END YOUR TURN IMMEDIATELY** to wait for the user's answers.
> - **Gate 2 (Review Lock)**: NEVER mark `steps["app-architecture"].status = "done"` until the user explicitly approves the drafted `docs/ARCHITECTURE.md`.
> - **Explicit-Only Fast-Track**: Skip architectural grilling ONLY if the user explicitly instructs you to decide everything with defaults without asking.

## Step-by-Step Procedure

### Step 1 — Archetype-Driven Architectural Analysis

Analyze `docs/PRD.md` + `docs/SPEC.md` across all 12 architectural dimensions, adapting strictly to the app archetype (never inventing a backend, queue, monorepo, or microservice layer when the app does not need one):

1. **System Topology & Mermaid Diagrams**:
   - Define exact runtime boundaries matching the PRD archetype.
   - Plan required Mermaid diagrams (always quote node labels containing special characters like `()` or `[]`):
     - **Always required**: System Architecture Topology (`flowchart TB`/`LR`) and Application Runtime & Request/Data Lifecycle Flowchart (`flowchart LR`).
     - **Required whenever app persists structured data (remote OR local DB)**: Database Entity-Relationship Diagram (`erDiagram`).
     - **Required when app has auth, offline-first sync, webhooks, realtime, or background jobs**: Sequence Diagram (`sequenceDiagram`).
2. **Repo Shape, Complexity Sizing & Tech Stack**:
   - Read [folder-patterns.md](./references/folder-patterns.md) Section 1 (Decision Matrix) to choose the optimal repo shape (Single Repo vs. JS/TS Monorepo vs. Polyglot Monorepo) and architectural ceremony proportional to project size.
   - Lock exact framework, strict language config, styling, state/async data, single-source validation schemas (or OpenAPI/Proto contract for polyglot stacks), persistence/ORM, auth (only if required), and test runners.
3. **Database & Persistence Architecture** *(remote DB OR local SQLite/IndexedDB/Drift/Realm)*:
   - Complete physical schema derived from `docs/SPEC.md` entities and `BR-*` invariants: tables/collections, column types, nullability, PK/FK, unique & check constraints, query-driven indexes, delete/cascade policy, and audit timestamps.
   - **Query, Transaction & Concurrency Rules**: Multi-write transaction boundaries (unit of work), N+1 query prevention, connection pooling (remote) or WAL/journal & busy-timeout configuration (local SQLite).
   - **Migrations & Deterministic Seeding**: Forward-only migrations (including local DB `onUpgrade`/IndexedDB version upgrades) + deterministic seed dataset for Milestone 1 mock mode, local dev, and tests.
   - **Swappable Repository Boundary**: Define repository interfaces per domain with a deterministic **Mock adapter (Milestone 1)** and **Real adapter (Milestone 2+)** adhering to the exact same schemas and error contracts.
4. **API, Realtime & Background Jobs** *(mark `N/A` if `has_backend: false`)*:
   - API style (REST / tRPC / GraphQL / RPC), versioning, standardized success & error envelope, pagination/filtering/sorting, auth transport, CSRF/CORS, idempotency, and rate limiting.
   - If `SPEC.md` requires realtime updates (SSE/WebSockets) or scheduled/async jobs, specify transport, retry/backoff, and idempotency rules.
5. **External Integrations & File/Media Storage** *(mark `N/A` if self-contained)*:
   - Wrap every external vendor (payments, email, OAuth, AI APIs, push notifications) behind an **adapter interface** (with a Mock adapter for Milestone 1/tests, timeouts, retries, and webhook signature verification)—never scatter raw third-party SDK calls across feature code.
   - Define file/media storage strategy (object storage + signed URLs vs. local app documents directory), allowed MIME types, max file sizes, and cleanup rules.
6. **UI Component & Headless Primitive Layer** *(mandatory when `has_ui: true`)*:
   - Lock a battle-tested, accessible primitive foundation so agents **never** fall back to raw browser `<select>`, `<input type="date">`, `alert()`, or broken hand-rolled popovers:
     - *Web*: Radix UI / Base UI / React Aria / Ark UI + shadcn/ui patterns, vetted calendar/date-picker (`react-day-picker` + `date-fns`), portal-based overlays, toast system.
     - *Mobile (RN/Expo)*: React Native Reusables / Tamagui + `@gorhom/bottom-sheet` + vetted date-time picker.
     - *Flutter / Native*: Material 3 / Cupertino themed overlays & vetted picker packages.
   - Record explicit **Banned Raw Control Anti-Patterns**.
7. **Stack-Adapted Canonical Folder Structure & Import Boundaries**:
   - Use [folder-patterns.md](./references/folder-patterns.md) to craft the **exact idiomatic folder tree** matching the chosen language, framework, and repo shape (including root-level `tests/e2e/`, `docs/`, `.agents/`, config files, and avoiding framework-specific routing/bundling traps).
   - Verify **Parallel Subagent Ownership Seams**: ensure layers and vertical features have clean, disjoint directory boundaries so downstream subagents can work in parallel without file conflicts.
   - Define explicit unidirectional dependency rules for every active layer (Frontend/Mobile, Backend, Desktop IPC, and/or Monorepo).
8. **DRY / Reusability & Cross-Cutting Engineering Standards**:
   - **Inspect & Reuse Before Write** + **Rule of Two** + **Single Source of Truth** validation schemas (or OpenAPI/Proto contract in polyglot repos).
   - Lock **Cross-Cutting Technical Conventions** so parallel subagents never diverge: ID format (UUIDv7/ULID/CUID), timestamp & timezone format (UTC ISO-8601 in storage, localized at display), numeric/money precision (integer minor units / Decimal — never float for currency), pagination envelope, null vs. undefined rules, and locale/i18n baseline.
   - Stack-idiomatic naming conventions, strict typing, state separation, centralized error handling (zero silent `catch {}`), and module cohesion.
9. **Environment, Local Dev & Build/Deployment Constraints**:
   - Startup-validated env schema, `.env.example` policy, strict client vs. server secret isolation, one-command local dev bootstrap (e.g., Docker Compose / local DB / seed).
   - Target runtime & distribution constraints that affect code legality (e.g., Node vs. Edge runtime, SSR vs. static SPA, mobile OS permissions/EAS builds, Tauri/Electron IPC security, CI pipeline gates).
10. **Security, Caching, Offline/Sync & Observability**:
    - Security boundaries addressing `NFR-*` (parameterized queries, boundary validation, resource-level authz, secrets hygiene, local storage protection).
    - Cache keys/invalidation, optimistic update rollback, offline queue/conflict resolution (if applicable).
    - Structured logging (zero stray `console.log`/`print`), correlation/request IDs, error reporting hooks, and healthcheck endpoint (if backend).
11. **Testing Pyramid & Mechanical Enforcement Tooling**:
    - Unit vs. Integration (DB/API) vs. E2E (`playwright-cli` / Maestro / Flutter integration) boundaries + isolated test DB/fixtures strategy.
    - Exact Wave 0 tooling & CLI commands (`typecheck`, `lint`, `format`, `test:unit`, `test:integration`, `test:e2e`, `build`).
12. **Architecture Decision Records (`ADR-*`)**:
    - Document every high-impact trade-off (stack, repo shape, DB engine, UI primitive library, auth/sync choice) with context, decision, rejected alternatives, and consequences.

### Step 2 — Balanced Multi-Round Grilling (Lock Stack, Infrastructure & Trade-Offs Before Writing)

Conduct a structured architectural interview across **1–3 focused rounds** before drafting `docs/ARCHITECTURE.md`:

1. **Always Confirm Core Unlocked Architectural Decisions**:
   - Never silently pick the backend framework, database engine, offline-sync approach, UI primitive layer, repo shape (single repo vs. monorepo), authentication mechanism, external vendor adapters, hosting/deployment environment (e.g., managed cloud vs. self-hosted VPS), or hardware integration strategy without user confirmation.
   - Present a concise **Proposed Baseline** (repo shape, stack, DB/sync, UI primitives) with rationale, then probe every major trade-off not yet locked by `docs/PRD.md` or an existing codebase.
2. **Question Format (3–5 Questions Per Round)**:
   - Ask **3–5 focused, high-leverage questions** per round.
   - For each question, briefly state **why it matters** and offer **2–3 concrete options with trade-offs** (marking one `(Recommended)`). Never collapse unrelated decisions into one *"Use all defaults?"* prompt.
3. **Cross-Harness HARD STOP (Mandatory)**:
   - Set `steps["app-architecture"].status = "in_progress"` in `.agents/workflow-state.json`.
   - **DO NOT write `docs/ARCHITECTURE.md` and DO NOT proceed to Step 3 in this turn.**
   - Use a native blocking question tool only if your harness pauses execution; otherwise output numbered markdown questions and **END YOUR TURN IMMEDIATELY**.
4. **Follow-Up Rounds When Answers Introduce New Constraints**:
   - After the user answers Round 1, inspect second-order implications (e.g., if the user chooses *"self-hosted Linux VPS"*, follow up on reverse proxy/TLS, off-site backups, container topology, or resource constraints if unclear; if they pick a different backend or offline sync engine, confirm resulting contract/tooling impacts).
   - If high-impact architectural decisions remain open, ask a concise Round 2 (3–5 questions) and **HARD STOP** again.
   - If a technical constraint reveals a conflict or missing requirement in `docs/SPEC.md` or `docs/PRD.md`, flag it and back-sync upstream docs once agreed.
5. **Fast-Track Mode (Explicit Opt-In Only)**:
   - Activate **only** if the user explicitly asks to skip questions and generate `docs/ARCHITECTURE.md` using your recommendations.

### Step 3 — Draft `docs/ARCHITECTURE.md` (Only After Trade-Offs Are Locked)

1. Read [architecture-template.md](./references/architecture-template.md) and [folder-patterns.md](./references/folder-patterns.md).
2. Write `docs/ARCHITECTURE.md` completely:
   - Include syntactically valid Mermaid diagrams (System Topology, Runtime/Data Lifecycle Flowchart, Database `erDiagram`, and conditional Sequence Diagram).
   - Emit **ONLY the exact stack-adapted folder structure** tailored to this project's chosen tech stack and repo shape—never paste unused trees from other stacks.
   - Mark genuinely inapplicable sections concisely as `N/A — <reason from PRD archetype>` instead of adding dead boilerplate.
   - Record all major decisions as `ADR-001`, `ADR-002`, ...
3. Keep `steps["app-architecture"].status = "in_progress"` in `.agents/workflow-state.json` (**do NOT mark `"done"` yet**).

### Step 4 — Draft Review Gate (HARD STOP) & Approval State Update

1. Summarize the locked stack, deployment topology, Mermaid diagrams included, database entities/indexes, stack-adapted folder structure, cross-cutting conventions, and Wave 0 verification commands.
2. **HARD STOP — END YOUR TURN**: Ask the user to approve `docs/ARCHITECTURE.md` or request edits. **Do NOT mark `app-architecture` as `"done"` in this turn.**
3. **On the next turn, only after explicit user approval** (or after applying requested edits and receiving approval):
   - Update `.agents/workflow-state.json` setting `steps["app-architecture"].status = "done"`.
   - Deliver the Next Step Handoff below.

## Exit Criteria (Verification Checklist)

Before marking `app-architecture: done`, verify:
- [ ] Core architectural trade-offs (stack, repo shape, DB/sync, UI primitives, hosting/deployment, integrations) were explicitly confirmed by the user **before** drafting (unless user explicitly opted into Fast-Track).
- [ ] `docs/ARCHITECTURE.md` exists and follows [architecture-template.md](./references/architecture-template.md).
- [ ] Mermaid System Topology (`flowchart`) and Runtime/Data Lifecycle (`flowchart`) diagrams are present and syntactically valid (labels with special chars quoted).
- [ ] Database section includes a complete Mermaid `erDiagram`, physical table/collection specs (types, PK/FK, constraints, indexes, delete rules), query/transaction/WAL rules, migration & deterministic seed strategy, and swappable Mock → Real repository contract (or `N/A` if truly stateless).
- [ ] Canonical folder structure and import boundaries are tailored strictly to the chosen tech stack, repo shape, and framework idioms—with clean parallel subagent ownership seams and zero framework routing/bundling traps.
- [ ] If `has_backend: true`, API contract, error envelope, pagination, auth transport, and realtime/job rules (if needed) are defined.
- [ ] If external integrations or file uploads exist in `SPEC.md`, adapter interfaces (with Mock adapters) and media storage rules are defined.
- [ ] If `has_ui: true`, an accessible UI primitive & complex-control stack is locked with explicit banned raw-control anti-patterns.
- [ ] DRY policy, cross-cutting conventions (IDs, timestamps, money, pagination), env/local-dev/deployment runtime constraints, observability, testing pyramid, and exact Wave 0 verification commands are specified.
- [ ] No screen-by-screen user journeys (`docs/FLOWS.md`) or visual styling tokens (`docs/DESIGN.md`) leaked in.
- [ ] Major decisions are recorded as `ADR-*`, the user explicitly reviewed and approved `docs/ARCHITECTURE.md`, and `.agents/workflow-state.json` is updated with `app-architecture: done` (only after user approval).

## Next Step Handoff

Once verified, inform the user that `docs/ARCHITECTURE.md` is ready and recommend proceeding to **`app-flows`** to produce `docs/FLOWS.md` (complete screen inventory, per-screen functional breakdown, interaction states, and end-to-end user journeys).
