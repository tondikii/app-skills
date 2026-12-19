# Agentic Application Engineering Skills (`app-skills`)

A cross-platform **Agent Skills** suite that turns even a minimal app idea into a production-grade, well-architected, continuously verified codebase—adapting cleanly to **fullstack web, client-only web, local-DB mobile, desktop (Tauri/Electron), monorepos, and headless CLI/API apps**.

Inspired by [`obra/superpowers`](https://github.com/obra/superpowers), [`mattpocock/skills`](https://github.com/mattpocock/skills), and [`affaan-m/ecc`](https://github.com/affaan-m/ecc), with optional visual UI/UX design via [`storytold/figcraft`](https://github.com/storytold/figcraft).

---

## End-to-End Pipeline

```mermaid
flowchart LR
    W["0. app-workflow (Router)"] --> A1["1. app-prd"]
    A1 --> A2["2. app-spec"]
    A2 --> A3["3. app-architecture"]
    A3 --> A4["4. app-flows"]
    A4 --> A5["5. app-design"]
    A5 --> B1["6. app-curate-skills"]
    B1 --> B2["7. app-design-subagents"]
    B2 -. "If has_figcraft" .-> B3["8. app-figcraft-design"]
    B2 -- "Skip" --> B4["9. app-plan-milestones"]
    B3 --> B4
    B4 --> B5["10. app-agents-md"]
    B5 --> C1["11. app-execute-milestone (M1 -> Mn)"]
```

---

## The 12 Skills

| # | Skill | Phase | Output (SSOT) | Purpose |
| :- | :--- | :--- | :--- | :--- |
| 0 | **[`app-workflow`](./skills/app-workflow/SKILL.md)** | Router | `.agents/workflow-state.json` | Inspects state, resumes next step, handles skips & upstream revisions |
| 1 | **[`app-prd`](./skills/app-prd/SKILL.md)** | Phase A | `docs/PRD.md` | Clarifies vision, users, app archetype (`has_ui`, `has_backend`, persistence), scope & non-goals |
| 2 | **[`app-spec`](./skills/app-spec/SKILL.md)** | Phase A | `docs/SPEC.md` | Translates PRD into testable `FR-*`, `BR-*`, `NFR-*`, domain entities & edge cases |
| 3 | **[`app-architecture`](./skills/app-architecture/SKILL.md)** | Phase A | `docs/ARCHITECTURE.md` | Mermaid topology/lifecycle/ERD, stack, UI primitive lock, Mock→Real repo boundary, stack-adapted folders, standards, Wave 0 tooling & `ADR-*` |
| 4 | **[`app-flows`](./skills/app-flows/SKILL.md)** | Phase A | `docs/FLOWS.md` | Canonical screens (`SCR-*`), per-screen functional IA, navigation map, user journeys (`FLW-*`), required states & E2E matrix |
| 5 | **[`app-design`](./skills/app-design/SKILL.md)** | Phase A | `docs/DESIGN.md` | Semantic light/dark tokens, layout archetypes, `CMP-*` Reuse Matrix, Complex Interactive Controls Contract, a11y rules & `has_figcraft` opt-in |
| 6 | **[`app-curate-skills`](./skills/app-curate-skills/SKILL.md)** | Phase B | `.agents/skills/` | Right-sized, security-audited project skill suite (core defaults, registry/`ctx7` library skills, custom rules & optional `project-figcraft`) |
| 7 | **[`app-design-subagents`](./skills/app-design-subagents/SKILL.md)** | Phase B | `.agents/subagents/` | Disjoint-ownership specialist roster (`ROSTER.md` + `<role>.md`) for parallel waves, optional `figcraft-designer` & read-only quality gates |
| 8 | **[`app-figcraft-design`](./skills/app-figcraft-design/SKILL.md)** | Phase B *(Opt.)* | `docs/design/` | Real-app reference discovery (Gate 0), FigCraft Design System + open control states, screens, `@2x` PNGs & `design-manifest.json` using curated skills/subagents |
| 9 | **[`app-plan-milestones`](./skills/app-plan-milestones/SKILL.md)** | Phase B | `docs/tasks/` | User-testable milestones (`M1`..`Mn`), Pre-Flight checks, Wave 0 tooling, compact `Files`/`Interfaces`/`Steps` tasks, User Test Scripts & Exit Gates |
| 10 | **[`app-agents-md`](./skills/app-agents-md/SKILL.md)** | Phase B | `AGENTS.md` | Ultra-lean root command center (~60–100 lines) indexing SSOT docs, hard guardrails, verification gate & quiet commands |
| 11 | **[`app-execute-milestone`](./skills/app-execute-milestone/SKILL.md)** | Phase C | Verified `M<n>` | Token-saver continuous execution (inline/reused roles, hard Wave-0 gate, silent-on-pass), DOM-first E2E/open-control QA & diff-scoped audits |

---

## Core Engineering Guarantees

1. **Minimal-Prompt Friendly & Gap-Sensitive Questioning**: Start with a 3-word idea (or just *"start app-workflow"*). Every planning/setup skill detects missing context, asks focused questions using your harness's most UX-friendly interactive UI (with clean numbered fallback), and **strictly stops** to wait for your reply before writing anything.
2. **Proper Interactive UI Controls**: Locks accessible primitive libraries in `ARCHITECTURE.md`, defines open-state/portal/keyboard behavior in `DESIGN.md`, bans raw browser `<select>`/`<input type="date">`/`alert()`, builds shared `components/ui/*` in M1 Wave 1, and clicks them open in live E2E QA.
3. **Structural DRY & Stack-Adapted Standards**: Enforces `CMP-*` reuse, `Interfaces.Consumes/Produces`, *Inspect & Reuse Before Write*, unidirectional import boundaries, and Wave 0 strict typecheck/lint/format/test tooling.
4. **User-Testable Milestones & Lean Continuous Execution**: Every milestone ships a tangible deliverable (`M1` Interactive Core UI + Mock → `M2` Real Persistence → `M3` Auth/Integrations → `M4` Hardening), executed continuously in token-saver mode (reused roles/inline default, hard Wave-0 gate, silent-on-pass verification, diff-scoped audits) until all gates pass.

---

## Installation

### Via `npx skills` (Antigravity, Claude Code, Cursor, Codex, OpenCode)
```bash
npx skills add tondikii/app-skills
```

### Local or Global Copy
Copy `skills/` into your harness's skill discovery folder:
- **Project-local (Open Standard / Antigravity)**: `<project>/.agents/skills/`
- **Global (Antigravity)**: `~/.gemini/config/skills/` or `~/.agents/skills/`
- **Claude Code**: `<project>/.claude/skills/` or `~/.claude/skills/`

---

## Quickstart

Works with minimal prompts inside your target repository:

1. **Start or Resume**: Say *"Start app-workflow for a personal expense tracker"* (or simply *"Start app-workflow"* / *"Continue workflow"*).
2. **Phase A (Discovery → Design)**: Answer short interactive questions to lock PRD, Spec, Architecture, Flows, Design System, and whether to opt into FigCraft visual design.
3. **Phase B (Harness, Optional FigCraft & Plan)**: Say *"Continue"* to curate skills, design subagents (including FigCraft support when opted in), run optional FigCraft artboards, plan milestones, and compile `AGENTS.md`.
4. **Phase C (Ship Milestones)**: Say *"Execute M1"* — the agent runs continuously until all gates pass, then gives you a **Manual User Test Script** to test, give feedback, or approve for `M2`.

---

## Target Project Layout

```text
<target-project>/
├── AGENTS.md                       # Lean root operating manual (+ optional CLAUDE.md pointer)
├── docs/
│   ├── PRD.md | SPEC.md | ARCHITECTURE.md | FLOWS.md | DESIGN.md
│   ├── design/                     # Optional (only when app-figcraft-design runs)
│   │   ├── references/             # Curated visual references + direction.md
│   │   ├── app.figcraft | design-manifest.json | exports/*.png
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

For inter-skill contracts, canonical IDs, and cross-harness questioning rules, see [docs/WORKFLOW_CONTRACT.md](./docs/WORKFLOW_CONTRACT.md).
