# Delegation, Parallelism & Context Discipline

Open only when `>=2` disjoint parallel tasks, heavy specialist isolation, or an independent risky/Exit diff review justifies separate subagent contexts.

## Cost-Benefit Threshold

| Situation | Strategy |
| --- | --- |
| `quick` track, Wave 0, single task, or coupled edits | Stay **inline** (no dispatch overhead). |
| `>=2` substantive tasks with disjoint write paths & test resources | Dispatch a small parallel batch from active `.agents/subagents/ROSTER.md`. |
| Focused debugging or heavy E2E/UI check | Delegate when separate tooling/context materially speeds critical path. |
| Risky task (`auth/money/migration/security`) or Milestone Exit diff | Use read-only `reviewer` (plus parallel `security-auditor` if active); tiny low-risk CLI/libs may stay inline. |

Resolve curated skills from `.agents/skills-manifest.json` metadata first; load matching bodies once per context. Use the [harness adapter](_shared-harness-adapters.md); run inline if subagents are unavailable. Agents execute their brief without spawning child agents.

## Subagent Brief Contract

```markdown
Role: <canonical role & mode> | Task: <ID + block>
Checkout: <path, branch, base SHA or review range>
Ownership: <writable paths & test resources, or read-only> | Prereqs: <contracts/commits>
Acceptance: <observable outcomes + failure cases> | Refs: <spec, PNG, standards>
Skills: <matched skill paths> | Verify: <exact commands + expected RED/GREEN>
Return: status, commit SHA, changed paths, command/exit counts, findings/blockers (compact — no raw logs)
```

## Parallel Worktrees & Semantic Merge Checks

1. Confirm disjoint write paths (including tests/config), isolated mutable test resources, and stable contracts before dispatching writers. Serialize lockfile/shared-state edits under one owner.
2. Branch each writer worktree from the **current integrated milestone HEAD**; confirm readable instructions, skills, and runnable checks.
3. Integrate commits sequentially, run combined interface/typecheck suites, and check for **semantic merge conflicts** even when Git reports clean merges: duplicate migration timestamps/schema versions, conflicting route/API payload shapes, mismatched env names, duplicate utility/component names, and modified shared fixtures.

## 1-Turn Exit Gate Fan-Out
On the clean Exit snapshot, run concurrently: (1) local chain (`typecheck && lint && format:check && test && build && audit && appctl check all`), (2) `e2e-qa`, (3) `reviewer`, (4) `security-auditor` *(if active)*.

## Context & Compaction Discipline

- Anchor state in committed Git history, `MILESTONE_BASE_SHA`, and the compact milestone execution log (one entry per task: ID, commit/range, check outcomes, open findings).
- After compaction or resume, re-read any modified contract before editing and reconcile checkboxes against Git ancestry.
- Require compact return payloads; never paste full raw test logs into the coordinator context.
