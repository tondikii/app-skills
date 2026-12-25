<!-- SHARED FILE: edit in /shared, then run `node scripts/sync-shared.mjs`. Do not edit copies. -->
# Interaction Protocol (all app-* skills)

Reply to the user in the user's language. These rules keep behavior identical across harnesses.

## Asking

1. Ask only a decision that cannot be inferred and is needed to proceed. Ask exactly one decision per question and one question per native call or text turn. Put the (Recommended) option first when applicable.
2. After asking, stop all work: no drafting, state changes, or other tool calls until a real answer arrives. For a nonblocking tool or text, end the turn. For a blocking tool, continue only after receiving an answer. An empty answer, timeout, interruption, or refusal is not approval; resolve it before dependent work. If higher-priority host instructions prevent stopping, report the limitation honestly.
3. Never re-ask an answered decision. Interview adaptively; no quota forces an assumption. Record safe, reversible defaults and their risks with `node .agents/bin/appctl.mjs decide "<what>" "<why>" "<risk if wrong>"`.
4. Never infer consent from silence or a quota for money, permissions, security, or data loss. An explicit "defaults" accepts only clearly presented recommendations; it does not approve gates or undisclosed consequential decisions.

## Gates

Full uses Scope, Architecture+Design (architecture only for headless), Plan, and Milestone Exit. Feature uses Brief + Plan and Milestone Exit. Task mode stops for approval before risky changes.
A gate is a short summary plus one approve/edit question. Wait for explicit approval of that gate. A refusal keeps it open. A revision reopens affected approvals and preserves matching evidence.
For full and feature, record preimplementation approval in `.agents/workflow-state.json` `gates`.

## Autonomy

Between gates, work autonomously except when a needed decision requires an answer. Also stop for: destructive operations, secrets or credentials, effects outside the repo, or 3 failed recovery attempts on the same problem.

## Seeing images

Before showing a screenshot to the user, open it yourself with the image-view method for your harness. If your harness cannot view images, say so and rely on DOM/metric checks instead of claiming visual verification.
