# Agentic Application Engineering Workflow Contract

> **Master architectural specification** governing all 12 skills in this repository.
> Every skill MUST conform to the boundaries, canonical IDs, state schema, and quality contracts defined here so the end-to-end pipeline remains cohesive, cross-platform, and drift-free.

---

## 1. Design Philosophy

1. **Adaptive to Any Application Archetype**: Supports fullstack web apps, frontend/client-only web apps, mobile apps with local-only databases, mobile + backend apps, desktop apps, and headless/CLI apps. No skill assumes a backend or UI exists unless declared in `docs/PRD.md`.
2. **Single Source of Truth (Anti-Duplication & Anti-Drift)**: Each document owns a strict slice of decisions. Downstream documents **reference** upstream canonical IDs instead of restating upstream prose.
3. **Interactive Discovery & Two-Gate Discipline**: Every Phase A planning skill conducts balanced multi-round discovery (3–5 trade-off questions per round, challenging assumptions and blind spots) and **hard-stops to wait for user answers** *before* writing its artifact. Phase B setup skills hard-stop at their confirmation gates *before* installing/generating artifacts. Every planning/setup skill keeps `.agents/workflow-state.json` at `in_progress` until the user explicitly approves the drafted artifact (Strict 2-Gate), while Fast-Track Mode is allowed *only* on explicit user opt-in. Only Phase C (`app-execute-milestone`) runs continuously wave-by-wave without stopping until its milestone exit gate.
4. **Progressive Disclosure**: Every `SKILL.md` stays focused and scannable; reusable templates, checklists, and catalogs live in `references/` and are loaded on demand.
5. **Structural Quality Over Wishful Thinking**: Proper UI controls, DRY reusability, strict folder/coding standards, and user-testable milestones are enforced mechanically across architecture, design, task waves, subagent prompts, and automated verification gates.
6. **Cross-Platform Portability**: Follows the open Agent Skills specification (`skills/<name>/SKILL.md`), works across Antigravity, Claude Code, Cursor, Codex, OpenCode, and `npx skills`, and stores target-project artifacts in standard git-tracked paths (`docs/`, `.agents/`, `AGENTS.md`).

---

## 2. Pipeline Order & I/O Matrix

```text
[0]  app-workflow            (Router / State Manager)

── PHASE A: Product, Architecture, Flows & Visual Design ────────────────────
[1]  app-prd                 ──▶ docs/PRD.md
[2]  app-spec                ──▶ docs/SPEC.md
[3]  app-architecture        ──▶ docs/ARCHITECTURE.md
[4]  app-flows               ──▶ docs/FLOWS.md
[5]  app-design              ──▶ docs/DESIGN.md
[6]  app-figcraft-design     ──▶ docs/design/              [OPTIONAL / SKIPPABLE]

── PHASE B: Agentic Harness & Milestone Plan ────────────────────────────────
[7]  app-curate-skills       ──▶ .agents/skills/
[8]  app-design-subagents    ──▶ .agents/subagents/
[9]  app-plan-milestones     ──▶ docs/tasks/
[10] app-agents-md           ──▶ AGENTS.md (+ optional CLAUDE.md pointer)

── PHASE C: Autonomous Milestone Execution ──────────────────────────────────
[11] app-execute-milestone   ──▶ Working, verified, user-testable Milestone N
```

| Step | Skill Name | Primary Inputs | Primary Outputs | Exclusive Ownership (SSOT) | Optional / Conditional |
| :- | :--- | :--- | :--- | :--- | :--- |
| 0 | `app-workflow` | Target repo state | `.agents/workflow-state.json` | Pipeline status, next-step routing, skip/resume rules | Always available |
| 1 | `app-prd` | User idea / brief | `docs/PRD.md` | Problem, target users, app archetype, goals, non-goals, scope boundaries, success metrics | Required |
| 2 | `app-spec` | `docs/PRD.md` | `docs/SPEC.md` | Functional requirements (`FR-*`), non-functional requirements (`NFR-*`), domain rules, edge cases, acceptance criteria | Required |
| 3 | `app-architecture` | `docs/PRD.md`, `docs/SPEC.md` | `docs/ARCHITECTURE.md` | Mermaid topology/lifecycle/ERD diagrams, stack, UI primitive lock, DB migrations/seeds, Mock→Real repository contract, API/integrations/media adapters, stack-adapted folder structure (FE/BE/Mobile/Desktop/CLI/Monorepo), import boundaries, DRY & cross-cutting conventions, env/deployment constraints, Wave 0 tooling, ADRs (`ADR-*`) | Required |
| 4 | `app-flows` | `docs/SPEC.md`, `docs/ARCHITECTURE.md` | `docs/FLOWS.md` | Screen/route inventory (`SCR-*`), per-screen functional breakdown (sections, fields, actions, states), navigation map, user-visible journeys (`FLW-*`), edge/recovery UX & Critical-Path E2E matrix (zero technical arch duplication) | Required (CLI/API apps map command/endpoint flows) |
| 5 | `app-design` | `docs/ARCHITECTURE.md`, `docs/FLOWS.md` | `docs/DESIGN.md` | Semantic light/dark tokens (incl. dark-mode elevation & iconography), interactive micro-states, screen layout archetypes, Component Reuse Matrix (`CMP-*`), Complex Interactive Controls Contract (Select, DatePicker, Dialog, Table, etc.), overflow/microcopy & accessibility rules | Simplified or skipped for headless/no-UI apps |
| 6 | `app-figcraft-design` | `docs/DESIGN.md`, `docs/FLOWS.md` | `docs/design/app.figcraft`, `docs/design/design-manifest.json`, `docs/design/exports/*.png` | Visual UI/UX artboards in FigCraft (`storytold/figcraft`), variables/auto-layout components (incl. open control states), 8-point visual self-QA, `@2x` per-screen PNG renders & structured handoff manifest | **Optional (skippable)** |
| 7 | `app-curate-skills` | `docs/PRD.md`..`docs/DESIGN.md`, optional `docs/design/` | `.agents/skills/<name>/SKILL.md`, `.agents/skills-manifest.json` | 12-category exhaustive skill curation: Tier 1 proven defaults (`context7`, `playwright-cli`, debugging, TDD, DRY review, build-recovery, security) + Tier 2 registry/`ctx7` discovery & security audit + Tier 3 custom project skills | Required |
| 8 | `app-design-subagents` | `docs/ARCHITECTURE.md`, `docs/FLOWS.md`, `docs/DESIGN.md`, `.agents/skills/` | `.agents/subagents/ROSTER.md`, `.agents/subagents/<role>.md` | 5-pillar specialist subagent catalog, disjoint write-ownership matrix, parallel/sequential delegation topology, Reuse-Before-Write & read-only audit protocols | Required |
| 9 | `app-plan-milestones` | All Phase A docs + `.agents/skills/` + `.agents/subagents/ROSTER.md` | `docs/tasks/INDEX.md`, `docs/tasks/M<n>-<slug>.md` | Right-sized user-testable milestones, Pre-Flight checks, Wave 0 tooling & split UI primitives, Superpowers-style compact tasks (`Files`, `Interfaces: Consumes/Produces`, checkable steps), User Test Scripts, Exit Gates & `M<n>-FIX-*` feedback loop | Required |
| 10 | `app-agents-md` | All Phase A + B artifacts | `AGENTS.md` (root), optional scoped `apps/*/AGENTS.md` & `CLAUDE.md` pointer | Lean root command center (~100–200 lines): SSOT doc map, 8 non-negotiable guardrails, domain-grouped skills index, subagent roster summary, verified CLI commands & escalation policy | Required |
| 11 | `app-execute-milestone` | `AGENTS.md`, `docs/tasks/M<n>-*.md`, `.agents/subagents/`, `.agents/skills/` | Implemented & verified codebase + updated task statuses + User Test Report | Continuous uninterrupted wave-by-wave execution with git checkpointing, context/ownership hygiene, inter-wave interface sync, cross-scope routing, bounded self-healing & full archetype-adapted QA/DRY/security/visual gates | Repeatable per milestone |

---

## 3. Canonical Cross-Reference IDs

All skills MUST use consistent, grep-friendly IDs so tasks, tests, FigCraft frames, and reviews trace back cleanly:

| Artifact | ID Pattern | Example |
| :--- | :--- | :--- |
| Functional Requirement (`SPEC.md`) | `FR-001` | `FR-012` |
| Non-Functional Requirement (`SPEC.md`) | `NFR-001` | `NFR-004` |
| Domain / Business Rule (`SPEC.md`) | `BR-001` | `BR-003` |
| Architecture Decision Record (`ARCHITECTURE.md`) | `ADR-001` | `ADR-002` |
| Screen / Route / Entry Surface (`FLOWS.md`) | `SCR-01` | `SCR-03-Settings` |
| User Journey / Flow (`FLOWS.md`) | `FLW-01` | `FLW-02-CreateInvoice` |
| Reusable UI Component (`DESIGN.md`) | `CMP-01` | `CMP-04-DateRangePicker` |
| Milestone (`docs/tasks/`) | `M1` | `M1-core-ui-mock` |
| Atomic Task (`docs/tasks/M<n>-*.md`) | `M1-T01` | `M2-T07` |

---

## 4. Target Project Output Layout

```text
<target-project>/
├── AGENTS.md                           # Slim, authoritative root operating manual
├── CLAUDE.md                           # Optional 3-line pointer to AGENTS.md (if Claude Code is used)
├── docs/
│   ├── PRD.md
│   ├── SPEC.md
│   ├── ARCHITECTURE.md
│   ├── FLOWS.md
│   ├── DESIGN.md
│   ├── design/                         # Created ONLY if app-figcraft-design is run
│   │   ├── app.figcraft
│   │   ├── design-manifest.json
│   │   └── exports/
│   │       └── <SCR-ID>[--state].png
│   └── tasks/
│       ├── INDEX.md
│       ├── M1-<slug>.md
│       └── M2-<slug>.md
└── .agents/
    ├── workflow-state.json
    ├── skills-manifest.json
    ├── skills/
    │   └── <skill-name>/SKILL.md
    └── subagents/
        ├── ROSTER.md
        └── <role-name>.md
```

---

## 5. `.agents/workflow-state.json` Schema

Maintained by `app-workflow` and updated at the exit gate of every skill:

```json
{
  "version": 1,
  "project_name": "string",
  "app_archetype": "fullstack-web | client-only-web | mobile-local-db | mobile-fullstack | desktop | cli-api | hybrid",
  "has_ui": true,
  "has_backend": true,
  "has_figcraft": false,
  "steps": {
    "app-prd": { "status": "pending | in_progress | done | skipped", "artifact": "docs/PRD.md" },
    "app-spec": { "status": "pending", "artifact": "docs/SPEC.md" },
    "app-architecture": { "status": "pending", "artifact": "docs/ARCHITECTURE.md" },
    "app-flows": { "status": "pending", "artifact": "docs/FLOWS.md" },
    "app-design": { "status": "pending", "artifact": "docs/DESIGN.md" },
    "app-figcraft-design": { "status": "pending", "artifact": "docs/design/design-manifest.json", "optional": true },
    "app-curate-skills": { "status": "pending", "artifact": ".agents/skills-manifest.json" },
    "app-design-subagents": { "status": "pending", "artifact": ".agents/subagents/ROSTER.md" },
    "app-plan-milestones": { "status": "pending", "artifact": "docs/tasks/INDEX.md" },
    "app-agents-md": { "status": "pending", "artifact": "AGENTS.md" }
  },
  "active_milestone": "M1 | null"
}
```

---

## 6. Four Non-Negotiable Quality Contracts

Every relevant skill MUST enforce these four structural pillars:

1. **Proper Interactive UI Controls Contract**
   - `app-architecture` locks a battle-tested headless/accessible UI primitive layer (e.g., Radix UI / Base UI / React Aria / shadcn/ui for web; RN Reusables / Bottom Sheet / proper date libraries for mobile; Material 3 / Cupertino overlays for Flutter).
   - `app-design` specifies explicit behavior, portal layering, keyboard navigation, and responsive adaptation for fragile controls (**Select/Combobox, Date/Range Picker, Dialog/Drawer/Sheet, Popover/Menu, Table, Form Validation/Toast**) and forbids unstyled raw browser `<select>` / `<input type="date">` on web unless explicitly justified.
   - `app-figcraft-design` designs open/expanded control states on the Design System page.
   - `app-plan-milestones` schedules shared UI primitives in Milestone 1's Foundation Wave before feature screens.
   - `app-execute-milestone` verifies interactive open states in a real browser/simulator (e.g., `playwright-cli` clicking open dropdowns/date pickers and inspecting screenshots).

2. **DRY / Reusable Code Contract**
   - `app-architecture` enforces strict layer separation (`ui/` primitives, `components/` shared composites, `features/` domain modules, `hooks/`, `lib/` pure utilities, `schemas/` single-source types & validation, `repositories/` swappable data boundaries) plus a clear **Rule of Two** abstraction policy.
   - `app-design` publishes a **Component Reuse Matrix** mapping shared `CMP-*` components to `SCR-*` screens.
   - `app-plan-milestones` orders shared foundations ahead of parallel feature waves and binds every task's `Interfaces.Consumes` / `Produces` to shared modules.
   - `app-design-subagents` & `app-execute-milestone` embed a **Reuse-Before-Write** protocol in every engineering subagent and a blocking DRY audit in `code-reviewer`.

3. **Codebase Standards & Mechanical Enforcement Contract**
   - `app-architecture` defines the canonical modular folder tree, unidirectional import rules, naming/typing/error-handling conventions, and concrete automated tooling (strict typechecker, linter, formatter, dead-code check, test runner).
   - `app-plan-milestones` configures all automated tooling in Milestone 1 Wave 0 so standards are enforced mechanically on every wave.
   - `app-agents-md` distills non-negotiable guardrails and exact verification commands into root `AGENTS.md`.

4. **User-Testable Milestones & Continuous Autonomous Execution Contract**
   - `app-plan-milestones` decomposes work into tangible, demoable milestones where every milestone produces real user-observable progress (e.g., M1 Interactive UI + realistic mock data → M2 Real persistence/DB → M3 Auth/integrations → M4 Hardening), each with a concrete **Manual User Test Script** and **Automated Exit Gate**.
   - `app-execute-milestone` runs continuously wave-by-wave until the entire active milestone passes all build, test, E2E, visual-parity, DRY, and security gates—stopping only at the milestone boundary (or on genuine external blockers) to hand the user a ready-to-test deliverable.

---

## 7. Cross-Harness Interactive Two-Gate Protocol (Phase A & Phase B)

Because coding harnesses differ in whether interactive prompt tools pause execution (e.g., Codex default agent mode vs. Plan mode vs. Claude Code vs. Antigravity), every Phase A and Phase B skill MUST enforce this protocol mechanically:

1. **Gate 1 — Hard Stop Before Drafting / Generating**:
   - **Never** ask discovery or confirmation questions and write/install the target artifact in the same turn.
   - Set `steps["<skill>"].status = "in_progress"` (when state file exists), present your questions or proposal, and **END YOUR TURN IMMEDIATELY** without calling artifact-writing tools.
   - Use a native blocking question tool if the harness supports one; if unavailable or non-blocking, print crisp numbered markdown questions and end the turn.
   - **Explicit-Only Fast-Track**: Fast-Track Mode is strictly forbidden unless the user explicitly asks to skip questions (e.g., *"skip questions and write it with your defaults"*). A long or detailed initial brief is **not** Fast-Track—detailed briefs still require stress-testing for scope bloat, hidden assumptions, and trade-offs.
2. **Balanced Multi-Round Deep Grilling (Phase A)**:
   - Ask **3–5 focused, high-leverage questions per round** across **1–3 rounds** until all high-impact ambiguities are locked.
   - Actively **challenge and stress-test** assumptions (MVP bloat, persona/role redundancy, domain edge cases, stack/sync/deployment trade-offs) instead of rubber-stamping the brief.
   - Never collapse multiple distinct decisions into a single *"Use these defaults?"* confirmation. Each question MUST state **why it matters** and offer **2–3 concrete options with trade-offs** (marking one `(Recommended)`).
   - After each user reply, check whether their answers raise new architectural/domain implications; if high-impact ambiguity remains, run a targeted follow-up round and hard-stop again before drafting.
3. **Gate 2 — Draft Review Before Marking `done`**:
   - Draft the artifact only after Gate 1 is resolved, keeping `steps["<skill>"].status = "in_progress"`.
   - Present a concise summary of locked decisions and **END YOUR TURN** for user review.
   - Mark `steps["<skill>"].status = "done"` **only after** the user explicitly approves the draft (or approves after requested edits). Never mark a step `done` while defaults or questions are still pending user approval.

*(Phase C — `app-execute-milestone` — is intentionally exempt from mid-wave stops once Pre-Flight passes; it executes continuously until the verified Milestone Exit Gate.)*

---

## 8. Skill Authoring Standard (For This Repository)

Every skill in `skills/<skill-name>/` MUST satisfy:
- **Valid YAML Frontmatter**: lowercase hyphenated `name` and third-person trigger-focused `description` starting with clear activation cues (without dumping the entire procedure into the description).
- **Clear Structure**: Purpose → Prerequisites & Inputs → Step-by-Step Procedure (including Interactive Discovery / Grilling with explicit Hard Stop Turn-Boundary Gates for Phase A/B) → Output Contract → Verification / Exit Gate → Next Step Handoff.
- **Progressive Disclosure**: Keep `SKILL.md` crisp and actionable; place document templates, rubrics, and reference catalogs inside `references/`.
- **Back-Sync Discipline**: Whenever a downstream skill uncovers a genuine upstream gap or decision change, it explicitly updates the upstream SSOT document before finalizing its own artifact.
