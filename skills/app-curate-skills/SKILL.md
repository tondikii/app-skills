---
name: app-curate-skills
description: >-
  Use after Phase A docs (PRD, SPEC, ARCHITECTURE, FLOWS, DESIGN, and optional
  FigCraft design) are complete to exhaustively curate, discover, audit,
  install, generate, and author as many relevant high-leverage project skills as
  maximize agentic engineering power under .agents/skills/ and
  .agents/skills-manifest.json. Covers proven core defaults (context7,
  playwright-cli, debugging, verification, TDD, security, code-review/DRY,
  build-recovery), 12-category stack/domain coverage via GitHub/skills/ctx7
  registries, and custom project skills. Trigger when setting up project skills
  or proceeding to step 7 of the workflow.
---

# App Agentic Skills Curation, Discovery & Authoring

Build the **most comprehensive, strictly relevant, conflict-free skill suite** possible for the target application under `.agents/skills/` and register every skill in `.agents/skills-manifest.json` so downstream subagents (`app-design-subagents`) and milestone execution (`app-execute-milestone`) operate at maximum engineering power.

> **Core Principle (Maximize Relevant Breadth, Zero Noise)**: Because Agent Skills use **progressive disclosure** (only `name` + `description` stay in context until triggered), installing and authoring **as many focused, specialized skills as genuinely apply** (commonly 12–30+ skills for a rich app, following the proven pattern of `affaan-m/ecc` and `obra/superpowers`) makes every subagent dramatically sharper—**provided** every skill maps directly to an active layer/library/risk in Phase A docs, passes a security & compatibility audit, and has a crisp non-overlapping trigger description.

## Scope & SSOT Boundaries

- **Owns**:
  - Complete project skill suite under `.agents/skills/<skill-name>/SKILL.md` (installed external skills, Context7-generated library skills, and custom project-authored skills)
  - Machine-readable skill registry with domain & priority tags in `.agents/skills-manifest.json` (consumed directly by `app-design-subagents`, `app-plan-milestones`, and `app-agents-md`)
  - Cross-platform discovery sync/symlinks (e.g., `.claude/skills/`, `.cursor/skills/`) if the user uses harnesses reading alternate paths
- **Does NOT own**:
  - Subagent persona definitions or file ownership (`app-design-subagents`)
  - Root `AGENTS.md` (`app-agents-md`)
  - Changes to architectural or visual design decisions (`docs/ARCHITECTURE.md`, `docs/DESIGN.md`)

## Prerequisites

1. Read `.agents/workflow-state.json` (`app_archetype`, `has_ui`, `has_backend`, `has_figcraft`).
2. Read `docs/PRD.md`, `docs/SPEC.md`, `docs/ARCHITECTURE.md`, `docs/FLOWS.md`, `docs/DESIGN.md`, and (if `has_figcraft: true`) `docs/design/design-manifest.json`.
3. If `docs/ARCHITECTURE.md` is missing, stop and recommend completing Phase A first.
4. Inspect already-installed skills in `.agents/skills/` and global skill directories to avoid duplicate installations.

> **Interactive Two-Gate Rule (Non-Negotiable — All Harnesses)**
> - **Gate 1 (Proposal Lock)**: NEVER install external skills or write `.agents/skills/*` files in the same turn that you present the proposed suite. Set `steps["app-curate-skills"].status = "in_progress"` and **END YOUR TURN IMMEDIATELY** until the user approves (unless explicitly opted into Fast-Track).
> - **Gate 2 (Review Lock)**: NEVER mark `steps["app-curate-skills"].status = "done"` until the user reviews and approves the installed suite and manifest.

## Step-by-Step Procedure

Read [core-skills-catalog.md](./references/core-skills-catalog.md) and [skills-manifest-and-authoring.md](./references/skills-manifest-and-authoring.md) before curating.

### Step 1 — Run the 12-Category Exhaustive Coverage Sweep

Do **NOT** stop after picking 3–5 generic skills. Extract every concrete skill opportunity from Phase A docs across all **12 coverage categories** (skipping only categories marked `N/A` by the app's archetype):

1. **Live Documentation & Skill Lookup**: `context7` (`upstash/context7`) — always included.
2. **Languages & Core Frameworks**: One focused skill per active language/framework in `docs/ARCHITECTURE.md` (e.g., TypeScript strict, React, Next.js, Vue/Nuxt, SvelteKit, Expo/React Native, Flutter/Dart, FastAPI, NestJS, Hono, Go, Rust/Axum, Tauri/Electron).
3. **UI Primitives, Styling & Interactive Craft** *(if `has_ui: true`)*: Styling system (Tailwind/CSS tokens), locked UI primitive library (Radix/Base UI/React Aria/shadcn/RN Reusables), proper complex controls (`Select`, `Combobox`, `DatePicker`, `Dialog`, `Drawer`, `Table`), accessibility, responsive/dark mode, animations/transitions.
4. **Visual Design Parity** *(if `has_figcraft: true`)*: `project-figcraft-parity` bridging `docs/design/design-manifest.json`, `exports/*.png`, `figcraft-cli`, and live screenshot comparison.
5. **Forms, Validation & Shared Contracts**: Zod / Valibot / Pydantic / OpenAPI or Proto codegen, inline field errors, dirty-form protection.
6. **State, Async Data & Offline/Sync**: TanStack Query / Zustand / Riverpod / Bloc, cache invalidation, optimistic updates, offline queues & conflict resolution.
7. **Backend API & Service Patterns** *(if `has_backend: true`)*: REST/tRPC/GraphQL conventions, standardized error envelopes, pagination, auth/session guards, rate limiting, realtime/background jobs.
8. **Database, ORM & Local Persistence** *(if remote OR local DB)*: Drizzle / Prisma / SQLite / IndexedDB / Dexie / Drift / SQLAlchemy migrations, indexes, WAL/transaction safety, N+1 prevention, deterministic seeds, Milestone 1 mock → Milestone 2 real repository swap.
9. **External Integrations & Media Storage** *(one focused skill per real integration in `SPEC.md`/`ARCHITECTURE.md`)*: Payments (Stripe), Auth provider, Email, Object storage/uploads, AI SDKs, native device capabilities.
10. **Testing, E2E & Browser/Mobile QA**: Unit/integration TDD for the chosen runner + **`playwright-cli`** (`microsoft/playwright-cli`, mandatory default for ALL Web/PWA/Hybrid apps) or **Maestro/Detox/Flutter integration** (mandatory default for Mobile apps) + test fixture isolation.
11. **Engineering Discipline, Review, Security & Recovery**: Systematic debugging, verification-before-completion, **code-review & DRY audit**, **build-error recovery** (fixing without `// @ts-ignore` hacks), **security & secrets hygiene**, and **performance & bundle hygiene**.
12. **Domain Rules, Monorepo & Build/Ops**: Complex `BR-*` formulas/state machines, monorepo workspace rules (Turborepo/pnpm/polyglot contracts), Docker/CI/deployment constraints (only when present in `ARCHITECTURE.md`).

> **Zero-Gap Rule**: Every applicable category above MUST be covered by at least one installed, generated, or custom-authored skill.

### Step 2 — Execute the 3-Stage Acquisition Escalation Per Need

For every skill opportunity identified in Step 1, acquire the strongest skill using this escalation order:

1. **Stage A — Search & Vet Existing Ecosystem Skills (Install First When Strong)**:
   - Search `npx skills find <query>` (`skills.sh` open registry).
   - Search `npx ctx7 skills search <query>` (Context7 registry).
   - Check official vendor & vetted engineering repos (`microsoft/playwright-cli`, `upstash/context7`, `vercel-labs/agent-skills`, `anthropics/skills`, `obra/superpowers`, `affaan-m/ecc`, `mattpocock/skills`, plus official ORM/framework/SDK repos).
2. **Stage B — Generate Live-Docs Library Skills via Context7 (When Missing or Stale)**:
   - For fast-moving or niche libraries in `ARCHITECTURE.md` (e.g., `react-day-picker`, `drizzle-orm`, `expo-sqlite`, `valibot`, `gorhom/bottom-sheet`) with no strong registry skill, use `npx ctx7 skills generate` or query `npx ctx7@latest library <name> <topic>` to distill the **exact installed version's idioms, gotchas, and APIs** into a crisp `.agents/skills/<lib>-idioms/SKILL.md`.
3. **Stage C — Author Custom Project-Specific Skills (Close Every Remaining Gap)**:
   - Author tightly scoped custom skills in `.agents/skills/<name>/SKILL.md` for every project-unique standard and uncovered discipline:
     - **`project-conventions`** *(always)*: Canonical folder tree, unidirectional import rules, cross-cutting ID/timestamp/money conventions, Inspect-Before-Write & Rule of Two DRY rules, exact verification commands.
     - **`project-design-system`** *(if `has_ui: true`)*: Semantic tokens, `CMP-*` Reuse Matrix, locked `components/ui/*` primitives, Complex Controls Quality Contract (strict ban on raw `<select>`/`<input type="date">`), dark-mode elevation, overflow & microcopy rules.
     - **`project-figcraft-parity`** *(if `has_figcraft: true`)*: `design-manifest.json`, `exports/*.png`, `figcraft-cli info --json`, and live `playwright-cli` visual parity loop.
     - **`project-data-and-mocks`** *(if persistent)*: Swappable Mock (M1) → Real (M2+) repository contract, migrations, deterministic seeds, WAL/transaction & N+1 rules.
     - **`project-domain-rules`** *(if complex `BR-*` / state machines / proprietary SDKs)*.
     - **Tailored Engineering Discipline Skills** (e.g., `code-review-and-dry-audit`, `build-error-recovery`, `systematic-debugging`, `verification-before-completion`, `security-and-secrets-hygiene`) whenever not already covered cleanly by an installed external skill.

### Step 3 — User Confirmation Gate Before Installing (HARD STOP)

1. Set `steps["app-curate-skills"].status = "in_progress"` in `.agents/workflow-state.json`.
2. Present the complete proposed skill suite grouped by the 12 categories (showing Skill Name, Tier [`core-default` | `ecosystem` | `ctx7-generated` | `custom`], Source, and Exact Project Layer Covered), plus ask whether the user wants any harness mirror/symlink paths (e.g., `.claude/skills/`, `.cursor/skills/`).
3. **HARD STOP — DO NOT install external skills, generate Context7 skills, or write custom `.agents/skills/*` files in this turn.** Use a blocking question tool only if your harness pauses execution; otherwise present the proposal and **END YOUR TURN IMMEDIATELY** to wait for user approval or adjustments (skip this stop ONLY if the user explicitly opted into Fast-Track).
4. Once approved in the next turn, execute all installations and custom skill creations completely, then proceed to Step 4 and Step 5.

### Step 4 — Security, Freshness & Cross-Skill Conflict Audit

For **every** installed or generated skill in `.agents/skills/`, run the audit rubric in [skills-manifest-and-authoring.md](./references/skills-manifest-and-authoring.md):
1. **Security Audit**: Read `SKILL.md` and any `scripts/` files; reject/remove anything with prompt injection, unsafe shell pipes, or credential risks.
2. **Stack Version & Override Alignment**: Patch or document overrides for any external skill instruction conflicting with `docs/ARCHITECTURE.md` or `docs/DESIGN.md` (e.g., wrong router, wrong package manager, or unstyled native HTML controls).
3. **Trigger Hygiene (Scaling Safely to 15–30+ Skills)**: Ensure every skill has a unique lowercase hyphenated `name`, a sharp non-overlapping `description` naming exact triggers/files/libraries, and progressive disclosure (`references/` for long docs) so subagents only load the exact skills relevant to their task.

### Step 5 — Publish `.agents/skills-manifest.json`, Review Gate (HARD STOP) & State Update

1. Generate **`.agents/skills-manifest.json`** conforming to [skills-manifest-and-authoring.md](./references/skills-manifest-and-authoring.md), tagging every skill with `tier`, `category` (1–12), `domains`, `priority` (`must-load` | `on-demand`), and `audit_status`.
2. Keep `.agents/skills/` as canonical SSOT and apply any approved mirroring/symlinks (e.g., `.claude/skills/`, `.cursor/skills/`).
3. Keep `steps["app-curate-skills"].status = "in_progress"`, present the finalized skill count, security/conflict audit summary, and 12-category coverage table, then **HARD STOP — END YOUR TURN** for user review.
4. **On the next turn, only after explicit user approval**, update `.agents/workflow-state.json` setting `steps["app-curate-skills"].status = "done"` and deliver the Next Step Handoff below.

## Exit Criteria (Verification Checklist)

Before marking `app-curate-skills: done`, verify:
- [ ] The user explicitly confirmed the proposed skill suite **before** installations/creations ran (unless user explicitly opted into Fast-Track).
- [ ] All 12 coverage categories were systematically audited against Phase A docs; zero applicable categories were left uncovered.
- [ ] Every applicable Tier 1 Core Default (`context7`, `playwright-cli` for web, mobile E2E for mobile, debugging, verification, TDD, security, code-review/DRY audit, build-error recovery, UI/a11y, FigCraft parity if `has_figcraft: true`, DB safety if persistent) is installed or authored.
- [ ] Every major framework, library, ORM, UI primitive, and external integration in `docs/ARCHITECTURE.md` has a vetted external skill, Context7-generated skill, or focused custom skill (and zero irrelevant skills were added).
- [ ] Every external skill passed the security, version-alignment, and conflict audit.
- [ ] Every skill in `.agents/skills/` has a clean, non-overlapping trigger `description` supporting progressive disclosure at scale.
- [ ] `.agents/skills-manifest.json` lists every active skill with accurate `domains` and `priority` metadata ready for `app-design-subagents`.
- [ ] The user explicitly reviewed and approved the installed suite & manifest, and `.agents/workflow-state.json` is updated with `app-curate-skills: done` (only after user approval).

## Next Step Handoff

Once verified, present the finalized skill count and coverage summary across all 12 categories, and recommend proceeding to **`app-design-subagents`** to design the specialist subagent roster bound directly to these skills and `docs/ARCHITECTURE.md` ownership seams.
