# Subagent Roster & Blueprint Templates

## 1. `.agents/subagents/ROSTER.md`

```markdown
# Subagent Roster — <Project Name>

> **Upstream**: `docs/ARCHITECTURE.md`, `docs/DESIGN.md`, `.agents/skills-manifest.json`

| Role | Mode | Tier | Owned Paths | On-Demand Skills | Parallel |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `foundation-tooling-engineer` | `writer` | `balanced` | Root configs, `src/{config,schemas,lib}/**` | `project-conventions`, `context7` | Wave 0 |
| `figcraft-designer` *(if figcraft)* | `writer` | `deep` | `docs/design/**` | `project-figcraft`, `project-design-system` | Sequential |
| `design-system-engineer` *(if UI)* | `writer` | `deep` | `src/components/{ui,shared}/**`, `src/styles/**` | `project-design-system` | Wave 1 |
| `visual-qa-auditor` *(if UI)* | `read-only` | `balanced` | None | `project-design-system` *(+ `project-figcraft`)* | Step 8 / QA |
| `frontend-feature-engineer` | `writer` | `deep` | `src/{app,features}/**` | `project-conventions`, `project-design-system` | Disjoint slices |
| `database-persistence-engineer` | `writer` | `deep` | `src/{db,repositories}/**` | `project-data-and-mocks` | Parallel w/ UI |
| `e2e-qa-engineer` | `writer` | `balanced` | `tests/e2e/**` | `playwright-cli` | QA Gate |
| `code-reviewer` | `read-only` | `deep` | None | `project-conventions`, `project-design-system` | Diff-scoped |
| `security-reviewer` | `read-only` | `deep` | None | `project-conventions` *(combine w/ code on mock `M1`)* | Diff-scoped |
| `build-error-resolver` | `writer` | `balanced` | Failing files only | `project-conventions`, `context7` | On-demand |

## Delegation Notes
- Default: inline or 1 reused subagent/role. Finish Wave 0 before any parallel dispatch. Never overlap concurrent `owned_paths`.
- Audits: diff-scoped (`BASE..HEAD`). Combine `code+security` on mock `M1`; split on `M2+`. Run `visual-qa-auditor` only when UI changed.
- Cross-harness: Antigravity (`define_subagent`/`invoke_subagent`), Claude Code (`.claude/agents/<role>.md`), Cursor/Codex/OpenCode (inject `<role>.md`, verify `owned_paths`).
```

## 2. `.agents/subagents/<role-name>.md`

```markdown
---
name: <role-name>
role: <2-4 Word Title>
pillar: design | development | testing-qa | review-security | recovery | ops
mode: writer | read-only
model_tier: fast | balanced | deep
parallel_safe: true | false
owned_paths: ["<exact glob>"]
forbidden_paths: ["<other roles' globs>"]
must_load_skills: []            # 0-1 tiny delta max
on_demand_skills: ["<skill>"]   # Load only when active task needs it
read_docs: ["docs/ARCHITECTURE.md#<section>"]  # Never list AGENTS.md
---

# <Role Title> (`<role-name>`)

**Mission**: <1-2 sentences.>
**Scope**: Edit `owned_paths` only (report outside needs under `Cross-Scope`). Load `on_demand_skills` only when relevant. Inherits `AGENTS.md` (do not restate).
**Delta Rules**: <1-4 bullets unique to this role. Read-only auditors: inspect `git diff --stat` + hunks only, rank `CRITICAL`/`HIGH` [blocking]/`MEDIUM`/`LOW` w/ `file:line`, never edit.>
**Return (≤10 lines)**: `Status` (`DONE`|`BLOCKED`) | `Task(s)` | `Files`/`Findings` | `Reused` | `Verify` (`cmd` + exit/counts) | `Cross-Scope/Risks`
```
