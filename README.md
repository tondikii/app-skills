# `app-skills`

A minimal, token-efficient **Agent Skills** suite that turns a short app idea into a verified codebase across **web, mobile, desktop, monorepos, and CLI/API apps**.

Inspired by [`obra/superpowers`](https://github.com/obra/superpowers), [`mattpocock/skills`](https://github.com/mattpocock/skills), and [`affaan-m/ecc`](https://github.com/affaan-m/ecc), with optional visual UI design via [`storytold/figcraft`](https://github.com/storytold/figcraft).

## Pipeline

```mermaid
flowchart LR
    W["0. app-workflow"] --> A1["1. app-prd"] --> A2["2. app-spec"] --> A3["3. app-architecture"] --> A4["4. app-flows"] --> A5["5. app-design"]
    A5 --> B1["6. app-curate-skills"] --> B2["7. app-design-subagents"]
    B2 -. "has_figcraft" .-> B3["8. app-figcraft-design"] --> B4["9. app-plan-milestones"]
    B2 -- "skip" --> B4
    B4 --> B5["10. app-agents-md"] --> C1["11. app-execute-milestone (M1→Mn)"]
```

## Skills

| # | Skill | Output (SSOT) | Purpose |
| :- | :--- | :--- | :--- |
| 0 | [`app-workflow`](./skills/app-workflow/SKILL.md) | `.agents/workflow-state.json` | Reconciles state, resumes, skips, handles upstream revisions |
| 1 | [`app-prd`](./skills/app-prd/SKILL.md) | `docs/PRD.md` | Vision, personas, archetype (`has_ui`, `has_backend`), V1 scope & non-goals |
| 2 | [`app-spec`](./skills/app-spec/SKILL.md) | `docs/SPEC.md` | Entities, `BR-*`, Given/When/Then `FR-*`, edge cases, `NFR-*` |
| 3 | [`app-architecture`](./skills/app-architecture/SKILL.md) | `docs/ARCHITECTURE.md` | Diagrams, stack, UI primitives, Mock→Real repos, folders, Wave 0 gates, `ADR-*` |
| 4 | [`app-flows`](./skills/app-flows/SKILL.md) | `docs/FLOWS.md` | `SCR-*` inventory & IA, nav map, `FLW-*` journeys, states, E2E matrix |
| 5 | [`app-design`](./skills/app-design/SKILL.md) | `docs/DESIGN.md` | Light/dark tokens, layout archetypes, `CMP-*` matrix, controls, a11y, `has_figcraft` |
| 6 | [`app-curate-skills`](./skills/app-curate-skills/SKILL.md) | `.agents/skills/` | Right-sized, audited project skills (`on-demand` default) |
| 7 | [`app-design-subagents`](./skills/app-design-subagents/SKILL.md) | `.agents/subagents/` | Disjoint-ownership roster (`ROSTER.md` + `<role>.md`) & read-only auditors |
| 8 | [`app-figcraft-design`](./skills/app-figcraft-design/SKILL.md) *(Opt.)* | `docs/design/` | Reference discovery, `app.figcraft`, `@2x` PNGs, `design-manifest.json` |
| 9 | [`app-plan-milestones`](./skills/app-plan-milestones/SKILL.md) | `docs/tasks/` | User-testable `M1`..`Mn`, Pre-Flight, Wave 0, compact tasks, Exit Gates |
| 10 | [`app-agents-md`](./skills/app-agents-md/SKILL.md) | `AGENTS.md` | Lean root command center (~50–80 lines) indexing SSOT & quiet commands |
| 11 | [`app-execute-milestone`](./skills/app-execute-milestone/SKILL.md) | Verified `M<n>` | Token-saver wave execution, DOM-first E2E, diff-scoped audits, test script |

## Guarantees

- **Hard-Stop Discovery**: Surfaces missing decisions via native interactive prompts (numbered fallback) and stops before drafting/advancing.
- **Accessible Controls**: Locks primitive libraries in `ARCHITECTURE.md`, bans raw `<select>`/`<input type="date">`/`alert()`, checks open states live in E2E.
- **DRY & Strict Standards**: `CMP-*` reuse, `Interfaces`, Rule of Two, unidirectional imports, Wave 0 `typecheck`/`lint`/`format`/`test`.
- **Lean Continuous Execution**: Inline/reused roles default, hard Wave-0 barrier, silent-on-pass logs, diff-scoped blocking audits, Manual User Test Script per milestone.

## Install

```bash
npx skills add tondikii/app-skills
```

Or copy `skills/` to: `<project>/.agents/skills/` (Open Standard/Antigravity), `~/.gemini/config/skills/` or `~/.agents/skills/` (global), or `<project>/.claude/skills/` (Claude Code).

## Quickstart

1. Say *"Start app-workflow for `<idea>`"* (or *"Continue"* to resume).
2. Complete **Phase A** (`PRD` → `DESIGN`, incl. FigCraft opt-in).
3. Complete **Phase B** (skills → subagents → optional FigCraft → milestones → `AGENTS.md`).
4. Say *"Execute M1"* — runs continuously until verified, then gives you a **Manual User Test Script**.

## Target Layout

```text
<project>/
├── AGENTS.md                       # Lean root manual (+ optional CLAUDE.md pointer)
├── docs/
│   ├── PRD.md | SPEC.md | ARCHITECTURE.md | FLOWS.md | DESIGN.md
│   ├── design/                     # Optional: references/, app.figcraft, design-manifest.json, exports/
│   └── tasks/                      # INDEX.md, M1-<slug>.md ...
└── .agents/
    ├── workflow-state.json | skills-manifest.json
    ├── skills/<name>/SKILL.md
    └── subagents/                  # ROSTER.md, <role>.md
```

Contracts & canonical IDs: [docs/WORKFLOW_CONTRACT.md](./docs/WORKFLOW_CONTRACT.md).
