# Workflow Contract

> Master spec for all 12 skills (router + 11 pipeline steps). Target projects install only `skills/<name>/`, not this doc.

## 1. Core Principles

1. **Archetype-Adaptive**: Never assume UI or backend unless declared in `docs/PRD.md`.
2. **Strict SSOT**: One owner per decision; downstream docs cite IDs instead of restating prose.
3. **Minimal-Prompt & Hard-Stop**: Surface missing high-impact decisions via native interactive prompts (numbered `a/b/c` fallback, `(Recommended)` first) and **stop immediately** before writing/advancing. Target 1 question round (Round 2 only on new forks).
4. **Token & Speed Discipline**: Keep `SKILL.md` lean and non-duplicative; batch independent reads/writes in parallel; default skills to `on-demand`; never copy `AGENTS.md` into subagents/skills; Phase C defaults to inline/reused-role execution with hard Wave-0 barrier, quiet logs, DOM-first E2E, and diff-scoped audits.
5. **Four Quality Gates**: Locked accessible UI primitives (zero raw `<select>`/`<input type="date">`/`alert()`); DRY (`CMP-*`, Rule of Two, `Interfaces`); stack-adapted boundaries + Wave 0 strict checks; user-testable milestones with Exit Gates.

## 2. Pipeline & SSOT Ownership

| # | Skill | Output (Exclusive SSOT) | Skip If |
| :- | :--- | :--- | :--- |
| 0 | `app-workflow` | `.agents/workflow-state.json` | — |
| 1 | `app-prd` | `docs/PRD.md` — problem, personas, archetype, V1 scope, non-goals, constraints, success bar | — |
| 2 | `app-spec` | `docs/SPEC.md` — entities, `BR-*`, `FR-*` (Given/When/Then), access, edge cases, `NFR-*` | — |
| 3 | `app-architecture` | `docs/ARCHITECTURE.md` — diagrams, stack, UI primitives, DB/Mock→Real, API, folders, standards, deploy, Wave 0, `ADR-*` | — |
| 4 | `app-flows` | `docs/FLOWS.md` — nav map, `SCR-*` inventory & IA, `FLW-*` journeys, states, E2E matrix | — *(CLI/API if no UI)* |
| 5 | `app-design` | `docs/DESIGN.md` — tokens, layout archetypes, `CMP-*`, controls contract, a11y, `has_figcraft` | `has_ui: false` |
| 6 | `app-curate-skills` | `.agents/skills/`, `.agents/skills-manifest.json` | — |
| 7 | `app-design-subagents` | `.agents/subagents/ROSTER.md`, `<role>.md` | — |
| 8 | `app-figcraft-design` | `docs/design/` — references, `app.figcraft`, `@2x` PNGs, `design-manifest.json` | `!has_figcraft` |
| 9 | `app-plan-milestones` | `docs/tasks/INDEX.md`, `M<n>-<slug>.md` | — |
| 10 | `app-agents-md` | `AGENTS.md` (+ optional scoped monorepo `AGENTS.md`, 3-line `CLAUDE.md`) | — |
| 11 | `app-execute-milestone` | Verified `M<n>` + Manual User Test Script | — |

## 3. Canonical IDs

`FR-001` | `BR-001` | `NFR-001` | `ADR-001` | `SCR-01-<Slug>` | `FLW-01` | `CMP-01` | `M1`, `M1-T01`, `M1-FIX-01`

## 4. `.agents/workflow-state.json`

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
    "app-curate-skills": { "status": "pending", "artifact": ".agents/skills-manifest.json" },
    "app-design-subagents": { "status": "pending", "artifact": ".agents/subagents/ROSTER.md" },
    "app-figcraft-design": { "status": "pending", "artifact": "docs/design/design-manifest.json", "optional": true },
    "app-plan-milestones": { "status": "pending", "artifact": "docs/tasks/INDEX.md" },
    "app-agents-md": { "status": "pending", "artifact": "AGENTS.md" }
  },
  "active_milestone": "M1 | null"
}
```

## 5. Two-Gate Hard-Stop Protocol

- **Gate 1 (Before writing/installing)**: Audit gaps vs. prompt + upstream docs. Batch all unlocked high-impact choices (~5–6 max) in 1 round using interactive prompts (`a/b/c` fallback, `(Recommended)` first). Set `status = "in_progress"` and **STOP**. Skip Gate 1 **only** when zero critical forks remain or user explicitly requests fast-track defaults.
- **Gate 2 (Draft review)**: After drafting, keep `status = "in_progress"`, show a 5–8 line summary, ask approve/edit, and **STOP**. Mark `"done"` only on explicit approval.
- **Phase C exemption**: `app-execute-milestone` runs continuously post Pre-Flight, stopping only at Exit Gate or true blockers.
- **Back-sync**: Any downstream change affecting an upstream decision updates that owning doc before finalizing.

## 6. Authoring Rules (This Repo)

- YAML `name` (hyphenated) + crisp **15–25 word** trigger `description` (paid on every turn).
- Self-contained `SKILL.md` with **zero template/catalog duplication** — schemas, templates, and catalogs live strictly in `references/`.
