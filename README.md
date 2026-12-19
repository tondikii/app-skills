# Agentic Application Engineering Skills (`fullstack-app-skills`)

A cross-platform **Agent Skills** suite that turns any application idea into a production-grade, well-architected, continuously verified codebase—adapting cleanly to **fullstack web apps, client-only web apps, mobile apps with local-only databases, desktop apps (Tauri/Electron), monorepos, and headless CLI/API services**.

Inspired by the disciplined engineering loops of [`obra/superpowers`](https://github.com/obra/superpowers), the artifact-driven pipeline of [`mattpocock/skills`](https://github.com/mattpocock/skills), and the multi-specialist agent/skill architecture of [`affaan-m/ecc`](https://github.com/affaan-m/ecc), enhanced with optional visual UI/UX design via [`storytold/figcraft`](https://github.com/storytold/figcraft) and milestone-driven uninterrupted execution.

---

## End-to-End Workflow

```mermaid
flowchart LR
    W["0. app-workflow (Router)"] --> A1["1. app-prd"]
    A1 --> A2["2. app-spec"]
    A2 --> A3["3. app-architecture"]
    A3 --> A4["4. app-flows"]
    A4 --> A5["5. app-design"]
    A5 -. "Optional" .-> A6["6. app-figcraft-design"]
    A5 -- "Skip" --> B1["7. app-curate-skills"]
    A6 --> B1
    B1 --> B2["8. app-design-subagents"]
    B2 --> B3["9. app-plan-milestones"]
    B3 --> B4["10. app-agents-md"]
    B4 --> C1["11. app-execute-milestone (M1 -> Mn)"]
```

---

## The 12 Skills

| # | Skill | Phase | Primary Output | Purpose |
| :- | :--- | :--- | :--- | :--- |
| 0 | **[`app-workflow`](./skills/app-workflow/SKILL.md)** | Router | `.agents/workflow-state.json` | Inspects repo state, resumes next step, manages optional skips & upstream re-runs |
| 1 | **[`app-prd`](./skills/app-prd/SKILL.md)** | Phase A | `docs/PRD.md` | Clarifies vision, users, scope/non-goals & application archetype (`has_ui`, `has_backend`, persistence) |
| 2 | **[`app-spec`](./skills/app-spec/SKILL.md)** | Phase A | `docs/SPEC.md` | Translates PRD into testable `FR-*`, `BR-*`, `NFR-*`, edge cases & Given/When/Then criteria |
| 3 | **[`app-architecture`](./skills/app-architecture/SKILL.md)** | Phase A | `docs/ARCHITECTURE.md` | Mermaid topology/flow/ERD diagrams, stack, UI primitive lock, DB migrations/seeds, Mock→Real repository contract, stack-adapted folder tree (FE/BE/Mobile/Desktop/Monorepo), DRY & code standards, Wave 0 tooling & `ADR-*` |
| 4 | **[`app-flows`](./skills/app-flows/SKILL.md)** | Phase A | `docs/FLOWS.md` | Canonical screen inventory (`SCR-*`), per-screen functional breakdown, navigation map, user journeys (`FLW-*`), required states & E2E matrix |
| 5 | **[`app-design`](./skills/app-design/SKILL.md)** | Phase A | `docs/DESIGN.md` | Semantic light/dark tokens, layout archetypes, `CMP-*` Component Reuse Matrix, Complex Interactive Controls Contract (Select, Combobox, DatePicker, Dialog, Drawer, Table) & accessibility rules |
| 6 | **[`app-figcraft-design`](./skills/app-figcraft-design/SKILL.md)** | Phase A *(Optional)* | `docs/design/` | Optional visual UI/UX design in **FigCraft** (Design System + open control states → Hero screens → All screens → `@2x` PNGs + `design-manifest.json`) |
| 7 | **[`app-curate-skills`](./skills/app-curate-skills/SKILL.md)** | Phase B | `.agents/skills/` | 12-category exhaustive skill curation: proven core defaults (`context7`, `playwright-cli`, debugging, TDD, DRY review, security), ecosystem discovery (`npx skills`, `ctx7 skills`), and custom project skills |
| 8 | **[`app-design-subagents`](./skills/app-design-subagents/SKILL.md)** | Phase B | `.agents/subagents/` | 5-pillar specialist subagent roster (`ROSTER.md` + `<role>.md`), disjoint write-ownership matrix, parallel/sequential delegation topology & cross-platform blueprints |
| 9 | **[`app-plan-milestones`](./skills/app-plan-milestones/SKILL.md)** | Phase B | `docs/tasks/` | Strategic, user-testable milestones (`M1`..`Mn`) with Superpowers-style compact tasks (`Files`, `Interfaces: Consumes/Produces`, checkable steps), Wave 0 tooling, User Test Scripts & Exit Gates |
| 10 | **[`app-agents-md`](./skills/app-agents-md/SKILL.md)** | Phase B | `AGENTS.md` | Final lean compilation (~100–200 lines) indexing all SSOT docs, non-negotiable guardrails, skills, subagents, verified commands & optional scoped monorepo/`CLAUDE.md` pointers |
| 11 | **[`app-execute-milestone`](./skills/app-execute-milestone/SKILL.md)** | Phase C | Verified Milestone | Continuous uninterrupted wave-by-wave execution with parallel subagents, bounded self-healing, E2E open-control checks, FigCraft visual parity & parallel DRY/security reviews |

---

## Core Engineering Guarantees

1. **Proper Interactive UI Controls (Zero Raw Native Fallbacks)**: Locks accessible primitive libraries in `ARCHITECTURE.md`, specifies portal layering/keyboard/open-state anatomy in `DESIGN.md`, builds shared `components/ui/*` primitives in Milestone 1 Wave 1 before feature screens, and clicks open `Select`, `Combobox`, `DatePicker`, and `Dialog` controls in live E2E QA (`playwright-cli` / mobile runners).
2. **Structural DRY & Reusability**: Enforces a `CMP-*` Component Reuse Matrix, `Interfaces.Consumes/Produces` task contracts, an *Inspect & Reuse Before Write* protocol in every writer subagent, and a blocking `code-reviewer` DRY audit at every Milestone Exit Gate.
3. **Stack-Adapted Codebase Standards & Mechanical Tooling**: Adapts canonical modular folder trees to the exact stack (SPA, Next.js, SvelteKit, Nuxt, Node/TS, NestJS, Python, Go, Rust, Laravel, Django, React Native/Expo, Flutter, Tauri, Electron, CLI, JS/TS & Polyglot Monorepos) and configures strict typecheck, lint/import-boundary, format, and test gates in Wave 0.
4. **User-Testable Milestones & Continuous Autonomous Execution**: Every milestone delivers tangible progress the user can test directly (e.g., `M1` Interactive Core UI + Realistic Mock Data → `M2` Real DB/API Persistence → `M3` Auth & Integrations → `M4` Hardening & Release), executed continuously without stopping between waves until every automated gate passes.

---

## Installation (Cross-Platform)

### Option 1 — Via `npx skills` (Antigravity, Claude Code, Cursor, Codex, OpenCode)
```bash
npx skills add tondikii/fullstack-app-skills
```

### Option 2 — Local Project or Global Installation
Copy the `skills/` directory into your target agent's discovery path:
- **Project-local (Antigravity / Open Standard)**: `<target-project>/.agents/skills/`
- **Global (Antigravity)**: `~/.gemini/config/skills/` or `~/.agents/skills/`
- **Claude Code**: `<target-project>/.claude/skills/` or `~/.claude/skills/`

---

## Quickstart

Inside your target application repository, invoke the router skill or start directly from Step 1:

1. **Start or Resume**: Ask your AI agent to use **`app-workflow`** (or *"Start the app workflow for my idea: ..."*).
2. **Walk Through Phase A (`app-prd` → `app-design` + optional `app-figcraft-design`)**: Answer focused grilling questions to lock product scope, specs, architecture, flows, design system, and optional FigCraft visual artboards.
3. **Set Up Your Agentic Harness (Phase B)**: Run **`app-curate-skills`** → **`app-design-subagents`** → **`app-plan-milestones`** → **`app-agents-md`**.
4. **Ship Milestone by Milestone (Phase C)**: Run **`app-execute-milestone`** to execute `M1` continuously until it passes all automated, E2E, visual, DRY, and security gates—then test `M1` directly with the provided **Manual User Test Script**, give feedback or approve, and continue to `M2`!

---

## Target Project Artifact Layout

```text
<target-project>/
├── AGENTS.md                        # Lean root command center (+ optional CLAUDE.md pointer)
├── docs/
│   ├── PRD.md
│   ├── SPEC.md
│   ├── ARCHITECTURE.md
│   ├── FLOWS.md
│   ├── DESIGN.md
│   ├── design/                      # Optional (created only if app-figcraft-design is run)
│   │   ├── app.figcraft
│   │   ├── design-manifest.json
│   │   └── exports/*.png
│   └── tasks/
│       ├── INDEX.md
│       └── M1-<slug>.md ...
└── .agents/
    ├── workflow-state.json
    ├── skills-manifest.json
    ├── skills/<skill-name>/SKILL.md
    └── subagents/
        ├── ROSTER.md
        └── <role-name>.md
```

For full inter-skill I/O contracts, canonical ID conventions, and quality rules, see [docs/WORKFLOW_CONTRACT.md](./docs/WORKFLOW_CONTRACT.md).
