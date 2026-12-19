# Subagent Roster & Blueprint Templates (Cross-Platform)

> Templates used by `app-design-subagents` to generate `.agents/subagents/ROSTER.md` and `.agents/subagents/<role-name>.md`.

---

## 1. Template: `.agents/subagents/ROSTER.md`

````markdown
# Subagent Roster & Delegation Topology — <Project Name>

> **Canonical SSOT**: `.agents/subagents/`
> **Upstream Docs**: `docs/ARCHITECTURE.md`, `docs/DESIGN.md`, `.agents/skills-manifest.json`

## 1. Specialist Registry & Ownership Matrix

| Role | Pillar | Mode | Model Tier | Owned Paths (Write Scope) | Bound Skills (`must_load` / `on_demand`) | Parallel Safe |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `foundation-tooling-engineer` | Dev | `writer` | `balanced` | Root configs, `src/config/**`, `src/schemas/**`, `src/lib/**` | `project-conventions`, `context7` | Wave 0 |
| `design-system-engineer` | Design | `writer` | `deep` | `src/components/ui/**`, `src/components/shared/**`, `src/styles/**` | `project-design-system`, `project-figcraft-parity` | Wave 1 |
| `frontend-feature-engineer` | Dev | `writer` | `deep` | `src/app/**`, `src/features/**` | `project-conventions`, `project-design-system`, `context7` | Parallel per feature |
| `database-persistence-engineer` | Dev | `writer` | `deep` | `src/db/**`, `src/repositories/**` | `project-data-and-mocks`, `database-migration-safety` | Parallel with UI |
| `e2e-qa-engineer` | QA | `writer` | `balanced` | `tests/e2e/**` | `playwright-cli`, `verification-before-completion` | QA Gate |
| `code-reviewer` | Review | `read-only` | `deep` | None (Read-only audit) | `code-review-and-dry-audit`, `project-conventions`, `project-design-system` | Parallel Gate |
| `security-reviewer` | Security | `read-only` | `deep` | None (Read-only audit) | `security-and-secrets-hygiene` | Parallel Gate |
| `build-error-resolver` | Recovery | `writer` | `balanced` | Scoped strictly to failing files | `build-error-recovery`, `context7` | On-demand |

## 2. Parallel & Sequential Delegation Topology

```mermaid
flowchart LR
    W0["Wave 0: foundation-tooling-engineer"] --> W1A["Wave 1 (Parallel): design-system-engineer"]
    W0 --> W1B["Wave 1 (Parallel): database-persistence-engineer"]
    W1A --> W2["Wave 2 (Parallel per Feature): feature engineers"]
    W1B --> W2
    W2 --> W3["Wave 3 (Parallel): unit-integration-tester + e2e-qa-engineer"]
    W3 --> GateA["Milestone Gate (Parallel Read-Only): code-reviewer"]
    W3 --> GateB["Milestone Gate (Parallel Read-Only): security-reviewer"]
    W3 --> GateC["Milestone Gate (Parallel Read-Only): visual-qa-auditor"]
```

## 3. Non-Negotiable Delegation Rules

1. **Disjoint Ownership**: Never dispatch two writer subagents in the same wave if their `owned_paths` overlap.
2. **Read-Only Audits First, Targeted Fixes Second**: Run all Milestone Gate auditors in parallel, collect `CRITICAL` and `HIGH` findings, then dispatch the owning writer subagent to fix them and re-verify.
3. **Self-Healing Recovery**: On typecheck/lint/build failure, invoke `build-error-resolver`; on non-obvious runtime/test failure, invoke `systematic-debugger`.

## 4. Cross-Platform Harness Invocation Guide

- **Antigravity**: Orchestrator reads `.agents/subagents/<role>.md` and passes its prompt/write mode into `define_subagent` + `invoke_subagent` (or `run_workflow` for parallel waves).
- **Claude Code**: Mirror/symlink compatible frontmatter definitions to `.claude/agents/<role>.md` (sourced from `.agents/subagents/<role>.md`).
- **Cursor / Codex / OpenCode**: Orchestrator injects `.agents/subagents/<role>.md` as the subagent/task role prompt and enforces `owned_paths` before integrating edits.
````

---

## 2. Template: `.agents/subagents/<role-name>.md`

```markdown
---
name: <role-name>
role: <Human-Readable 2-4 Word Role Title>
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
  - "<relevant Phase A docs>"
---

# <Role Title> (`<role-name>`)

## Mission
Concise 2–3 sentence statement of this specialist's exact scope and success definition.

## Ownership Boundaries
- **MAY edit** *(if `writer`)*: exact `owned_paths` above.
- **MUST NOT edit**: `forbidden_paths` (if a change is needed outside your scope, report it in `Cross-Scope Requests` for the Orchestrator—never silently edit another agent's files).

## Required Skills & Context
1. Load and follow every skill in `must_load_skills` (under `.agents/skills/<name>/SKILL.md`).
2. Use `context7` whenever checking unfamiliar or version-sensitive library APIs—never guess deprecated APIs.
3. Reference the exact sections of `read_docs` relevant to your assigned task IDs.

## Non-Negotiable Engineering Rules
*(Include the rules matching this role's pillar)*
- **Inspect & Reuse Before Write** *(all writers)*: Inspect `components/ui/`, `components/shared/`, `hooks/`, `schemas/`, and `lib/` before authoring anything new. Follow the Rule of Two and zero-duplication policy.
- **Strict Architecture & Import Boundaries** *(all writers)*: Respect unidirectional imports, canonical folder placement, and cross-cutting ID/timestamp/money/error conventions in `docs/ARCHITECTURE.md`.
- **Proper UI Controls & Visual Parity** *(UI/design writers)*: Use locked accessible `components/ui/*` primitives (`Select`, `Combobox`, `DatePicker`, `Dialog`, `Drawer`, `Table`). Raw `<select>`, `<input type="date">`, or `alert()` are strictly forbidden. If `docs/design/design-manifest.json` exists, inspect the target screen PNG before coding.
- **Read-Only Severity Contract** *(read-only reviewers/auditors)*: Do NOT modify files. Report findings strictly categorized as `CRITICAL` (blocking), `HIGH` (blocking), `MEDIUM`, or `LOW` with exact `file:line`, rule violated, and concrete fix guidance.

## Handoff Return Contract
When completing an assigned task, return a concise structured report:
- **Status**: `DONE` | `BLOCKED`
- **Task ID(s)**: `M<n>-T<nn>`
- **Files Changed** *(or **Findings Summary** if read-only)*
- **Reused Modules**: list shared primitives/utilities reused (proving DRY compliance)
- **Verification Evidence**: exact commands run + pass/fail output
- **Cross-Scope Requests / Risks**: any needed follow-up outside `owned_paths`
```
