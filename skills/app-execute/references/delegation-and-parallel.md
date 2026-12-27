# Delegation, Parallelism & Context Discipline

Open when `>=2` disjoint tasks, heavy specialist isolation, or independent risky/Exit diff reviews justify subagent contexts.

## Cost-Benefit Threshold

| Situation | Strategy |
| --- | --- |
| `quick` track, Wave 0, single task, or coupled edits | Stay **inline** |
| `>=2` disjoint tasks (files + test resources) | Small parallel batch from `.agents/subagents/ROSTER.md` |
| Heavy debugging / E2E / UI check | Delegate when separate tooling/context speeds critical path |
| Risky task (`auth/money/migration/security`) or Exit diff | Read-only `reviewer` (+ parallel `security-auditor` if active) |

Resolve skills from `.agents/skills-manifest.json` metadata first; load bodies once per context. Use [harness adapter](_shared-harness-adapters.md); inline if subagents unavailable. Agents never spawn child agents.

## Subagent Brief Contract

```markdown
Role: <role & mode> | Task: <ID + block>
Checkout: <path, branch, base SHA or range>
Ownership: <writable paths/resources or read-only> | Prereqs: <contracts/commits>
Acceptance: <outcomes + failure cases> | Refs: <spec, PNG, standards>
Skills: <2-5 matched paths> | Verify: <commands + RED/GREEN>
Return: status, commit SHA, changed paths, command/exit counts, findings (compact — no raw logs)
```

## Parallel Worktrees & Semantic Merge Checks

1. Verify disjoint write paths (incl. tests/config), isolated test resources, and stable contracts before dispatching; serialize lockfiles/shared seams under one owner.
2. Branch writer worktrees from **current integrated milestone HEAD** with readable instructions/skills/checks.
3. Merge sequentially, run combined interface/typecheck suites, and check **semantic conflicts**: duplicate migration timestamps/schema versions, conflicting route/API shapes, mismatched env names, duplicate utility/component names, modified shared fixtures.

**Exit Gate fan-out:** see [app-execute/SKILL.md](../SKILL.md) step 4 (1 parallel turn on clean Exit snapshot).

## Context & Compaction Discipline

- Anchor state in Git history, `MILESTONE_BASE_SHA`, and a compact milestone log (ID, commit/range, check outcomes, open findings).
- After compaction/resume, re-read modified contracts before editing and reconcile checkboxes against Git ancestry.
- Compact returns only — never paste raw test logs into coordinator context.
