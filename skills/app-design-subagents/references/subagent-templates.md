# Subagent Roster & Blueprint Templates

> Used by `app-design-subagents` to author `.agents/subagents/ROSTER.md` and `.agents/subagents/<role-name>.md`.

## 1. Template: `.agents/subagents/ROSTER.md`

````markdown
# Subagent Roster & Ownership Matrix — <Project Name>

> **SSOT**: `.agents/subagents/` | **Upstream**: `docs/ARCHITECTURE.md`, `docs/DESIGN.md`, `.agents/skills-manifest.json`

## 1. Specialist Registry & Ownership Matrix

| Role | Pillar | Mode | Tier | Owned Paths (Write Scope) | Bound Skills | Parallel Safe |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `foundation-tooling-engineer` | Dev | `writer` | `balanced` | Root configs, `src/config/**`, `src/schemas/**`, `src/lib/**` | `project-conventions`, `context7` | Wave 0 |
| `figcraft-designer` *(if `has_figcraft`)* | Design | `writer` | `deep` | `docs/design/**` | `project-figcraft`, `project-design-system` | Sequential only |
| `design-system-engineer` | Design | `writer` | `deep` | `src/components/ui/**`, `src/components/shared/**`, `src/styles/**` | `project-design-system` | Wave 1 |
| `visual-qa-auditor` *(if `has_ui`)* | Design | `read-only` | `balanced` | None | `project-design-system`, `project-figcraft` *(if used)* | Step 8 & QA Gate |
| `frontend-feature-engineer` | Dev | `writer` | `deep` | `src/app/**`, `src/features/**` | `project-conventions`, `project-design-system` | Disjoint slices |
| `database-persistence-engineer` | Dev | `writer` | `deep` | `src/db/**`, `src/repositories/**` | `project-data-and-mocks` | Parallel w/ UI |
| `e2e-qa-engineer` | QA | `writer` | `balanced` | `tests/e2e/**` | `playwright-cli` *(on-demand QA wave)* | QA Gate |
| `code-reviewer` | Review | `read-only` | `deep` | None | `project-conventions`, `project-design-system` *(combine w/ security on mock `M1`)* | Diff-Scoped Gate |
| `security-reviewer` | Security | `read-only` | `deep` | None | `project-conventions` *(separate on `M2+` DB/auth/API)* | Diff-Scoped Gate |
| `build-error-resolver` | Recovery | `writer` | `balanced` | Failing files only | `project-conventions`, `context7` | On-demand |

## 2. Delegation & Cost Rules
1. **Token-Saver Default**: Execute cohesive sequential work inline or **reuse 1 warm subagent per role** across its milestone tasks—avoid cold-starting a new subagent per task.
2. **Disjoint Writes & Wave 0**: Finish Wave 0 completely before any parallel dispatch. Never dispatch two `writer` roles concurrently on overlapping `owned_paths`.
3. **Risk-Tiered Read-Only Gates**: On mock/UI-only `M1`, run `code + security` as **1 combined pass**; on `M2+` (DB/auth/payments/API), run `code-reviewer` & `security-reviewer` in parallel. Run `visual-qa-auditor` only when UI files changed.
4. **Model-Tier Routing**: `fast` = scaffold/configs/E2E script running/checkboxes; `balanced` = standard UI/CRUD & build fixes; `deep` = complex domain math, stubborn debugging, Final Gate audits.
5. **Self-Healing**: Fix trivial 1-file type/lint errors inline first; escalate multi-file build errors → `build-error-resolver`, unclear runtime/test failures → `systematic-debugger`.

## 3. Cross-Platform Invocation
- **Antigravity**: Orchestrator loads `.agents/subagents/<role>.md` into `define_subagent` / `invoke_subagent` (or `run_workflow` for parallel waves).
- **Claude Code**: Mirror compatible frontmatter to `.claude/agents/<role>.md` (sourced from `.agents/subagents/`).
- **Cursor / Codex / OpenCode**: Inject `.agents/subagents/<role>.md` as role instructions and enforce `owned_paths` before integrating changes.
````

---

## 2. Template: `.agents/subagents/<role-name>.md`

```markdown
---
name: <role-name>
role: <2-4 Word Title>
pillar: design | development | testing-qa | review-security | recovery | ops
mode: writer | read-only
model_tier: fast | balanced | deep
parallel_safe: true | false
owned_paths:
  - "<exact glob from docs/ARCHITECTURE.md>"
forbidden_paths:
  - "<paths owned by other roles>"
must_load_skills: []   # 0–1 tiny role-only delta skill max; default skills to on_demand_skills
on_demand_skills:
  - "<exact skill name from .agents/skills-manifest.json>"
  - "context7"
read_docs:
  - "docs/ARCHITECTURE.md#<relevant-section>"   # NEVER list AGENTS.md (already auto-injected)
---

# <Role Title> (`<role-name>`)

## Mission
1–2 crisp sentences defining scope and success criteria.

## Scope & Phase-Gated Skills
- **MAY edit** *(if `writer`)*: `owned_paths` only. Report needed outside edits under `Cross-Scope`—never edit other roles' files.
- **Skills**: Load `on_demand_skills` **only** when the assigned task actually needs them (e.g., `playwright-cli` only in QA wave, `context7` only for uncertain versioned APIs).
- **Inherits `AGENTS.md`**: Universal rules (DRY, import boundaries, UI control bans, silent-on-pass verification, no `@ts-ignore`/`any`) live in `AGENTS.md`—do not duplicate them here.

## Role-Only Delta Rules
*(1–4 tight bullets unique to this role, e.g., for UI writers: inspect `docs/design/exports/<SCR>.png` if `has_figcraft`; for read-only auditors: do NOT edit files, inspect `git diff --stat` + hunks only, rank `CRITICAL`/`HIGH` [blocking], `MEDIUM`, `LOW` with `file:line`.)*

## Handoff Return Contract (≤10 Lines, Zero Passing Log Dumps)
`Status` (`DONE`|`BLOCKED`) | `Task(s)` | `Files` *(or `Findings`)* | `Reused` | `Verify` (`cmd` + exit/counts) | `Cross-Scope / Risks`
```
