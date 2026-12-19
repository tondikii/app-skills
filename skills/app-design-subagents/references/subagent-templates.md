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
| `e2e-qa-engineer` | QA | `writer` | `balanced` | `tests/e2e/**` | `playwright-cli`, `verification-before-completion` | QA Gate |
| `code-reviewer` | Review | `read-only` | `deep` | None | `project-conventions`, `project-design-system` | Parallel Gate |
| `security-reviewer` | Security | `read-only` | `deep` | None | `project-conventions` | Parallel Gate |
| `build-error-resolver` | Recovery | `writer` | `balanced` | Failing files only | `project-conventions`, `context7` | On-demand |

## 2. Delegation Rules
1. **Disjoint Writes**: Never dispatch two `writer` roles concurrently on overlapping `owned_paths`.
2. **Parallel Read-Only Gates**: Run all `read-only` auditors simultaneously; route `CRITICAL`/`HIGH` findings to the owning `writer` and re-verify.
3. **Self-Healing**: Typecheck/lint/build failures → `build-error-resolver`; tricky runtime/test failures → `systematic-debugger`.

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
must_load_skills:
  - "<exact skill name from .agents/skills-manifest.json>"
on_demand_skills:
  - "context7"
read_docs:
  - "docs/ARCHITECTURE.md"
---

# <Role Title> (`<role-name>`)

## Mission
2 crisp sentences defining scope and success criteria.

## Boundaries & Context
- **MAY edit** *(if `writer`)*: `owned_paths` only. Report needed edits outside scope under `Cross-Scope Requests`—never silently edit other roles' files.
- **Load Skills**: Read all `must_load_skills` under `.agents/skills/<name>/SKILL.md`; use `context7` before guessing version-sensitive APIs.

## Hard Rules
*(Keep only rules matching this role's pillar.)*
- **DRY — Inspect & Reuse Before Write** *(writers)*: Check `components/ui/`, `components/shared/`, `hooks/`, `schemas/`, `lib/` first; enforce Rule of Two.
- **Architecture Boundaries** *(writers)*: Respect unidirectional imports and cross-cutting ID/time/money/error rules in `docs/ARCHITECTURE.md`.
- **Proper UI Controls & Visual Parity** *(UI writers)*: Use locked `components/ui/*` primitives—never raw `<select>`, `<input type="date">`, or `alert()`. Inspect `docs/design/exports/<SCR>.png` before coding if `has_figcraft: true`.
- **Read-Only Audit Contract** *(read-only auditors)*: Do NOT edit files. Report findings ranked `CRITICAL` (blocking), `HIGH` (blocking), `MEDIUM`, `LOW` with `file:line`, rule violated, and exact fix guidance.

## Handoff Return Contract
Return a concise report: **Status** (`DONE` | `BLOCKED`), **Task ID(s)**, **Files Changed** *(or **Findings**)*, **Reused Modules**, **Verification Evidence** (commands + observed output), **Cross-Scope Requests / Risks**.
```
