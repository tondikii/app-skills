<!-- SHARED FILE: edit in /shared, then run `node scripts/sync-shared.mjs`. Do not edit copies. -->
# Interaction Protocol (all app-* skills)

Reply to the user in the user's language. These rules keep behavior identical across harnesses.

## Asking

1. Ask only decisions that block drafting AND cannot be inferred from the prompt, repo, docs or `.agents/decisions.md`. Put the (Recommended) option first.
2. Native question tool available: send ALL pending questions (max 4) in ONE call. The UI shows them one at a time. Tool names per harness are in `_shared-harness-adapters.md`.
3. No native tool, or the call errors: ask plain text, EXACTLY ONE question, numbered options, then END THE TURN.
   Footer: `Reply 1/2/3, or "defaults" to accept every remaining recommendation.`
4. Never re-ask anything already answered.
5. Quota per stage: define <= 6, architect <= 5, design <= 3, feature track <= 4, quick track <= 2.
   Past the quota, take the recommendation and log it: `node .agents/bin/appctl.mjs decide "<what>" "<why>" "<risk if wrong>"`.
6. "defaults" (or equivalent) means accept the recommendation for every remaining question and log each one.

## Gates

Approval gates exist only at: Scope (end of app-define), Architecture+Design (end of app-design), Plan (end of app-plan), and Milestone Exit.
A gate is a 5-8 line summary plus one approve/edit question, then END THE TURN.
Never mark a gate passed without explicit approval. Record it in `.agents/workflow-state.json` `gates`.

## Autonomy

Between gates, never stop for confirmation. Stop only for: destructive operations, secrets or credentials, effects outside the repo, or 3 failed recovery attempts on the same problem.

## Seeing images

Before showing a screenshot to the user, open it yourself with the image-view method for your harness. If your harness cannot view images, say so and rely on DOM/metric checks instead of claiming visual verification.
