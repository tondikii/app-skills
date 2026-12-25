---
name: app-workflow
description: Route requests to build an app, extend a feature, fix a bug, resume work, or migrate v1 state.
---

# App Workflow Router

Use the [interaction protocol](references/_shared-interaction-protocol.md). Consult [harness adapters](references/_shared-harness-adapters.md) for the active harness when needed.

- **Quick** is a bug or small change. Go directly to [app-execute task mode](../app-execute/SKILL.md#task-mode) with no state setup. Ask for approval before a risky change.
- **Feature** extends an existing app. Draft a brief, prepare, design the UI delta if scoped, approve Brief + Plan, then execute one milestone.
- **Full** starts a new app. Approve Scope, draft architecture, prepare, approve Architecture+Design (architecture only for headless), approve Plan, then execute.
- If intent is unclear, ask one blocking question about the track and wait.

## Procedure

1. For full, feature or resume, install or refresh [appctl.mjs](scripts/appctl.mjs) at `.agents/bin/appctl.mjs`. Migrate explicit v1 before reading status. For absent or incomplete v2 state run `node .agents/bin/appctl.mjs bootstrap --track=<full|feature>`, then review defaults. Recover missing fields without treating drafted artifacts as approval. Resolve invalid data before transitioning.
2. For a brownfield bootstrap, preserve `AGENTS.md` and scoped instructions. Read relevant manifest, lockfile, entry points and checks. Record the observed stack and constraints in `docs/ARCHITECTURE.md` with links to their source.
3. Use `node .agents/bin/appctl.mjs status --json` or the same SessionStart result. Follow `next`, `read` and `gate`. Reuse those inputs while current. A verified clean milestone goes straight to Exit. A mismatch that blocks routing needs one decision, then wait. For an ambiguous active brief ask the user to choose one and record `active_change`. With no Node, apply the same [state and routing rules](references/state-schema.md) by hand.
4. Before design or headless/feature planning, follow [app-prepare](../app-prepare/SKILL.md) when its inputs have changed or results are absent. Use the selected add-on only when `design_addon` calls for it.
5. For a new feature, start a new active brief and reset its draft/plan status. For revisions, reopen only the impacted gates and reset their approval before proceeding. Full scope changes can reopen Scope and affected downstream approvals. Feature revisions use Brief + Plan. Carry forward untouched work and evidence that still matches the snapshot, checks and prerequisites.

Use the [state schema](references/state-schema.md) for gate and milestone transitions. Record safe autonomous decisions with `appctl decide`.
