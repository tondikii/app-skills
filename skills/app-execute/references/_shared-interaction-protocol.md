<!-- SHARED FILE: edit in /shared, then run `node scripts/sync-shared.mjs`. Do not edit copies. -->
# Interaction Protocol

Read once per session with your `_shared-harness-adapters.md` column (re-read after compaction). Batch independent reads, writes, and checks; chain dependent commands quietly. Keep chat brief and artifacts actionable for this project. Verify the outcome in the skill's existing step. Reply in the user's language.

## Asking & Waiting

1. **Proposal-First + Smart Batching:** log safe reversible defaults in one `appctl decide --batch='[...]'`. Ask only unsettled decisions: batch **1–4 independent** items in one native call or card (`1)–4)`), `(Recommended)` first (never dependent follow-ups).
2. After asking, **stop all work** until a real answer arrives — no drafts, edits, or tool calls. Empty/timeout/interruption/refusal ≠ approval.
3. Never re-ask answered decisions or infer consent for money, permissions, security, or data loss. `"defaults"` accepts shown recommendations only — never gates or undisclosed choices.

## Gates & Autonomy

- **Full:** Scope -> Arch+Design *(arch-only if headless)* -> Plan -> Exit. **Feature:** Brief+Plan -> Exit. **Task:** stop before risky edits.
- A gate is a brief summary + approve/edit question. Flip `gates` in `.agents/workflow-state.json` only on explicit approval. Revisions reopen affected gates and keep valid evidence.
- Between gates, work autonomously except for needed decisions, destructive ops, secrets, external effects, or 3 failed recoveries.
- Open screenshots in 1 parallel batch before showing (else cite DOM/metrics only).

## Red Flags — STOP

| Thought / impulse | Action |
|---|---|
| Batching >4 or dependent decisions | Split to 1–4 independent items and wait |
| Drafting/tools before an answer arrives | Stop all work immediately |
| Flipping `gates.*` from silence or `"defaults"` | Require explicit gate approval |
| Claiming pass/done from memory or old commit | Run fresh chained checks on HEAD |
