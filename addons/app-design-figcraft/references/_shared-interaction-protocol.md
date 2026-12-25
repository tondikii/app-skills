<!-- SHARED FILE: edit in /shared, then run `node scripts/sync-shared.mjs`. Do not edit copies. -->
# Interaction Protocol

Read this file and your column of `_shared-harness-adapters.md` once per session (re-read only after compaction). Batch independent reads and checks in parallel. Keep generated docs tabular and concise. Reply in the user's language.

## Asking & Waiting

1. Ask only decisions needed to proceed that cannot be inferred: **one decision per question**, one question per native call or text turn, `(Recommended)` first.
2. After asking, **stop all work** until a real answer arrives — no drafting, edits, or tool calls. Empty answer, timeout, interruption, or refusal is not approval.
3. Never re-ask answered decisions. Log safe reversible defaults with `node .agents/bin/appctl.mjs decide "<what>" "<why>" "<risk>"`.
4. Never infer consent from silence for money, permissions, security, or data loss. Saying `"defaults"` accepts only shown recommendations — not gates or undisclosed consequential choices.

## Gates & Autonomy

- **Full:** Scope -> Architecture+Design *(architecture-only if headless)* -> Plan -> Milestone Exit. **Feature:** Brief + Plan -> Milestone Exit. **Task:** stop before risky changes.
- A gate is a brief summary + one approve/edit question. Record pre-implementation approvals in `.agents/workflow-state.json` `gates` only after explicit approval. Revisions reopen affected gates and preserve matching evidence.
- Between gates, work autonomously except for needed decisions, destructive actions, secrets/credentials, external effects, or 3 failed recovery attempts.
- Before showing screenshots, open them with your harness image-view method (otherwise state you cannot view images and cite DOM/metric checks only).

## Red Flags — STOP

| Thought / impulse | Action |
|---|---|
| Bundling >1 decision in one turn | Split to 1 decision and wait |
| Drafting or running tools before an answer arrives | Stop all work immediately |
| Flipping `gates.*` from silence, `"defaults"`, or a draft | Require explicit gate approval |
| Claiming pass/done/fixed from memory or prior commit | Run a fresh command on current snapshot |
