---
name: app-design-subagents
description: >-
  Use after .agents/skills-manifest.json is ready to analyze the application's
  architecture, folder seams, flows, design system, and curated skills, and
  design a comprehensive, conflict-free specialist subagent roster under
  .agents/subagents/ (ROSTER.md + individual <role>.md blueprints). Covers
  lifecycle professions (Design, Development split by disjoint seams, Testing/QA,
  Review/Security/Recovery, and conditional Ops) for parallel and sequential
  delegation. Trigger when designing subagents or proceeding to step 8 of the
  workflow.
---

# App Strategic Subagents Architecture & Blueprint Authoring

Analyze the completed Phase A blueprints and `.agents/skills-manifest.json` to design the **most effective, high-specialization subagent team** under `.agents/subagents/` so that `app-plan-milestones` and `app-execute-milestone` can delegate tightly scoped work in **parallel waves** and **sequential quality gates**—producing faster execution, cleaner context windows, and higher engineering quality.

> **Core Principle (Rich Specialization, Zero Collisions)**: Following the proven multi-agent architecture of `affaan-m/ecc`, create **as many focused specialist subagents as genuinely improve quality and parallelism** (typically 8–18+ roles for full apps, fewer for small utilities)—**provided** every single subagent has a distinct lifecycle/domain mandate, strict non-overlapping `owned_paths`, explicit skill bindings from `.agents/skills-manifest.json`, and clear parallel vs. sequential rules.

## Scope & SSOT Boundaries

- **Owns**:
  - Master delegation topology, ownership matrix, parallel/sequential waves, and cross-platform invocation guide in `.agents/subagents/ROSTER.md`
  - Individual canonical subagent blueprints in `.agents/subagents/<role-name>.md` (YAML frontmatter + focused system prompt + baked-in reuse/component/boundary guardrails + structured handoff contract)
  - Optional mirror/adapter files (e.g., `.claude/agents/<role-name>.md`) if the user's harness reads an alternate directory
- **Does NOT own**:
  - Skill installation/authoring (`.agents/skills/` — `app-curate-skills`)
  - Milestone/task breakdown (`docs/tasks/` — `app-plan-milestones`)
  - Root `AGENTS.md` (`app-agents-md`)

## Prerequisites

1. Read `.agents/workflow-state.json` (`app_archetype`, `has_ui`, `has_backend`, `has_figcraft`).
2. Read `docs/ARCHITECTURE.md` (canonical folder structure, dependency boundaries, DB/API/integrations, testing pyramid), `docs/FLOWS.md` (screens & critical E2E flows), `docs/DESIGN.md` (if `has_ui: true`), `docs/design/design-manifest.json` (if `has_figcraft: true`), and `.agents/skills-manifest.json`.
3. If `.agents/skills-manifest.json` is missing, stop and recommend running `app-curate-skills` first so every subagent can be bound to concrete skills.

> **Interactive Two-Gate Rule (Non-Negotiable — All Harnesses)**
> - **Gate 1 (Roster Lock)**: NEVER write `.agents/subagents/ROSTER.md` or `<role-name>.md` files in the same turn that you present the proposed roster. Set `steps["app-design-subagents"].status = "in_progress"` and **END YOUR TURN IMMEDIATELY** until the user confirms (unless explicitly opted into Fast-Track).
> - **Gate 2 (Review Lock)**: NEVER mark `steps["app-design-subagents"].status = "done"` until the user reviews and approves the authored roster and blueprints.

## Step-by-Step Procedure

Read [subagent-catalog.md](./references/subagent-catalog.md) and [subagent-templates.md](./references/subagent-templates.md) before designing the roster.

### Step 1 — Map Architectural Ownership Seams & 5-Pillar Specialist Needs

Inspect `docs/ARCHITECTURE.md` Section 6 (Canonical Folder Structure) and `.agents/skills-manifest.json`, then systematically design specialist subagents across all **5 Lifecycle Profession Pillars** (adapting strictly to the app's real archetype—never creating a backend agent for a client-only app!):

1. **Pillar 1 — Design & Visual Craft** *(when `has_ui: true`)*:
   - `design-system-engineer` (owns `components/ui/`, `components/shared/`, `styles/` tokens, and all complex interactive primitives: Select, Combobox, DatePicker, Dialog, Drawer, Table).
   - `visual-qa-auditor` *(read-only — mandatory if `has_figcraft: true`, strongly recommended for any rich UI)*: compares live screenshots (incl. open controls & dark mode) against `docs/design/exports/*.png` and `docs/DESIGN.md`.
2. **Pillar 2 — Development Specialists (Split by Disjoint Directory Seams for Parallelism)**:
   - `foundation-tooling-engineer`: owns Wave 0 scaffold, strict linter/formatter/tsconfig, `config/`, `schemas/`, `lib/` pure utilities (or `packages/schemas`, `packages/config`, `packages/utils` in monorepos).
   - **UI / Client Specialists** *(adapt to stack)*:
     - Split by **disjoint feature slices** when the app has 3+ substantial independent features (e.g., `feature-core-ui-engineer`, `feature-analytics-ui-engineer`, `feature-settings-ui-engineer`) OR keep a focused `frontend-feature-engineer` / `mobile-ui-engineer` + `client-state-engineer` for smaller apps.
     - *Mobile*: `mobile-ui-engineer`, `local-db-engineer`, `native-device-engineer` (if camera/notifications/files).
     - *Desktop*: `desktop-renderer-engineer`, `desktop-ipc-core-engineer` (Tauri Rust / Electron main+preload).
   - **Data, Backend & Integration Specialists** *(only when applicable)*:
     - `database-persistence-engineer`: owns `db/` schema, migrations, seeds, and `repositories/` (both M1 Mock adapters and M2+ Real DB adapters).
     - `backend-api-engineer` *(if `has_backend: true`; split by vertical domain modules for large APIs)*.
     - `integrations-storage-engineer` *(if external third-party APIs, webhooks, auth providers, or media storage exist)*.
     - `contracts-codegen-engineer` *(if Polyglot Monorepo using `contracts/openapi/` or `proto/`)*.
3. **Pillar 3 — Testing & QA Verification Specialists**:
   - `unit-integration-tester`: owns colocated unit tests & `tests/integration/` (DB/repository/API contracts & isolated fixtures).
   - `e2e-qa-engineer`: owns `tests/e2e/` — executes `playwright-cli` (web) or Maestro/Detox/Flutter integration (mobile) against `docs/FLOWS.md` Critical-Path `FLW-*`, **explicitly opening Select, Combobox, DatePicker, and Dialog controls** and verifying zero console/network errors.
   - `a11y-performance-auditor` *(read-only — when `has_ui: true` and strict a11y/perf `NFR-*` exist)*: audits keyboard focus traps, WCAG AA contrast, bundle size, and query/list performance.
4. **Pillar 4 — Review, Security & Self-Healing Recovery Specialists (Blocking Gates & Support)**:
   - `code-reviewer` *(read-only, blocking gate)*: audits milestone diffs for **DRY / Rule-of-Two violations, duplicated helpers/components, raw native `<select>`/`<input type="date">`, import boundary violations, naming/typing/error standards, and spec compliance**.
   - `security-reviewer` *(read-only, blocking gate)*: audits boundary validation, parameterized queries, resource-level authz, XSS/CSRF/IPC safety, and secrets hygiene.
   - `build-error-resolver` *(surgical writer)*: invoked automatically on typecheck/lint/build failures—fixes root causes cleanly without `// @ts-ignore`, `any`, or disabling lint rules.
   - `systematic-debugger` *(investigator)*: invoked on non-obvious runtime/test/E2E failures to trace root cause with evidence before applying minimal fixes.
5. **Pillar 5 — Conditional Ops, Packaging & Docs Specialists** *(only if present in `ARCHITECTURE.md`)*:
   - `devops-release-engineer` (Docker Compose, CI workflows, build/packaging/EAS/Tauri configs).
   - `docs-sync-engineer` (API/OpenAPI/README/changelog sync if scoped).

### Step 2 — Enforce the 4 Anti-Collision & Quality Rules

Before presenting the roster, verify mathematically:
1. **Zero Overlapping Write Paths Among Parallel Writers**: Build the **Ownership Matrix** (`Role → owned_paths → forbidden_paths`). No two parallel-safe writer subagents may own the same file or directory! Shared root files (`package.json`, lockfiles, `tsconfig.json`) belong exclusively to `foundation-tooling-engineer` (or Orchestrator).
2. **Read-Only Auditors Run in Parallel**: All reviewers/auditors (`code-reviewer`, `security-reviewer`, `visual-qa-auditor`, `a11y-performance-auditor`) are `mode: read-only`, emit structured `CRITICAL/HIGH/MEDIUM/LOW` findings with `file:line`, and NEVER edit code directly—allowing all QA/review gates to execute in parallel simultaneously!
3. **100% Skill Coverage Binding**: Every skill in `.agents/skills-manifest.json` MUST be bound (`must_load_skills` or `on_demand_skills`) to at least one subagent so zero curated skills sit idle.
4. **Universal Guardrails Baked Into Every Writer Blueprint**: Every writer `.md` prompt embeds:
   - **Inspect & Reuse Before Write** (check `components/ui/`, `components/shared/`, `hooks/`, `schemas/`, `lib/` first)
   - **Import Boundary Enforcement** (from `docs/ARCHITECTURE.md`)
   - **Proper Interactive Controls Ban** (for UI writers: zero raw `<select>`/`<input type="date">`/`alert()`)
   - **Structured Return Contract** (files changed, reused modules, verification outputs, open risks)

### Step 3 — User Confirmation Gate Before Authoring (HARD STOP)

1. Set `steps["app-design-subagents"].status = "in_progress"` in `.agents/workflow-state.json`.
2. Present the proposed Subagent Roster summary table (Role Name, Pillar, Mode [`writer` | `read-only`], Model Tier [`fast` | `balanced` | `deep`], Owned Paths, Bound Skills, Parallel Safe) and the Parallel/Sequential Delegation Diagram, plus ask whether any harness mirror (e.g., `.claude/agents/`) is needed.
3. **HARD STOP — DO NOT write `.agents/subagents/ROSTER.md` or any `<role-name>.md` files in this turn.** Use a blocking question tool only if your harness pauses execution; otherwise ask the user to approve, split, or trim roles and **END YOUR TURN IMMEDIATELY** (skip this stop ONLY if the user explicitly opted into Fast-Track).

### Step 4 — Author `.agents/subagents/ROSTER.md` & Blueprints, Review Gate (HARD STOP) & State Update

Only after the user confirms the roster in Step 3:

1. Create **`.agents/subagents/ROSTER.md`** using [subagent-templates.md](./references/subagent-templates.md), including:
   - Full Subagent Registry & Ownership Matrix
   - Parallel Wave & Sequential Gate Topology (Mermaid `flowchart`)
   - Cross-Platform Invocation Guide (Antigravity `define_subagent`/`invoke_subagent`/`run_workflow`, Claude Code `.claude/agents/`, Cursor/Codex/OpenCode blueprint loading)
2. Create an individual **`.agents/subagents/<role-name>.md`** blueprint for **every** approved subagent—concise, sharp, concrete paths from `docs/ARCHITECTURE.md`, concrete skill paths from `.agents/skills-manifest.json`, and zero generic filler.
3. Generate any approved harness mirrors (e.g., `.claude/agents/`).
4. Keep `steps["app-design-subagents"].status = "in_progress"`, summarize the created roster & ownership guarantees, and **HARD STOP — END YOUR TURN** for final user review.
5. **On the next turn, only after explicit user approval**, update `.agents/workflow-state.json` setting `steps["app-design-subagents"].status = "done"` and deliver the Next Step Handoff below.

## Exit Criteria (Verification Checklist)

Before marking `app-design-subagents: done`, verify:
- [ ] The user explicitly confirmed the proposed roster **before** `.agents/subagents/*` files were authored (unless user explicitly opted into Fast-Track).
- [ ] `.agents/subagents/ROSTER.md` exists with complete Ownership Matrix, Mermaid delegation topology, and cross-platform invocation guide.
- [ ] Every active lifecycle pillar (Design if UI, Development split cleanly by architecture seams, Testing/QA, Review/Security/Recovery, conditional Ops) is covered by focused specialist blueprints in `.agents/subagents/<role-name>.md`.
- [ ] Zero overlapping `owned_paths` exist between any two parallel-safe writer subagents.
- [ ] All reviewer/auditor roles are `mode: read-only` with structured severity-ranked finding output contracts.
- [ ] 100% of skills in `.agents/skills-manifest.json` are bound to relevant subagents.
- [ ] Every writer blueprint embeds **Inspect & Reuse Before Write**, import boundaries, proper UI control rules (for UI writers), and verification handoff requirements.
- [ ] The user explicitly reviewed and approved the authored roster & blueprints, and `.agents/workflow-state.json` is updated with `app-design-subagents: done` (only after user approval).

## Next Step Handoff

Once verified, summarize the finalized subagent roster and parallel execution topology, and recommend proceeding to **`app-plan-milestones`** to decompose the application into user-testable Milestones, Wave 0 foundation setup, parallel execution waves, and atomic tasks mapped directly to these subagents and skills (`docs/tasks/`).
