# Harness Compatibility Matrix

Honest capability and verification status for `app-skills` v2.0.0. No harness is marked **Verified E2E** until a full live scenario run is recorded in `bench/RESULTS.md` with exact harness and model versions.

## Status Tiers

| Harness | Status | Evidence | Notes |
| --- | --- | --- | --- |
| **Antigravity** | Adapter-Tested | `tests/session-start.test.mjs`, `tests/install-project-kit.test.mjs`, `scripts/sync-shared.mjs --check` | Strict protojson `SessionStart` hook, `.agents/hooks.json`, native `ask_question` / `update_steps` / `invoke_subagent` adapters. |
| **Claude Code** | Adapter-Tested | `tests/session-start.test.mjs`, `tests/install-project-kit.test.mjs`, `.claude-plugin/*.json` | Emits `.claude/agents/*.md`, `CLAUDE.md` (`@AGENTS.md`), and optional `hooks.SessionStart` in `.claude/settings.json`. |
| **Codex** | Adapter-Tested | `tests/install-project-kit.test.mjs`, `scripts/validate-skills.mjs` | Emits `.codex/agents/*.toml`; falls back to 1 numbered text question/turn unless experimental flag is enabled. |
| **OpenCode** | Adapter-Tested | `tests/session-start.test.mjs`, `tests/install-project-kit.test.mjs` | Emits `.opencode/agents/*.md` and optional `.opencode/plugins/app-skills-session.mjs`. |
| **Any other agent CLI** | Fallback | `shared/interaction-protocol.md` | Uses `AGENTS.md`, `appctl.mjs`, and 1 numbered text question/turn with no harness-specific dependencies. |

## Verified E2E Status
- **Verified E2E:** *None yet.* Promote a harness only after completing the Promotion Protocol below.

## Promotion Protocol (Adapter-Tested -> Verified E2E)
1. Run at least one `web-mvp` or `brownfield-feature` scenario live on the target harness (see [`bench/README.md`](../bench/README.md)).
2. Grade the resulting repo with `node evals/grade-project.mjs --scenario=<scenario> --project=<dir> --run-tests` and `node evals/grade-compliance.mjs --project=<dir>`.
3. Append the unedited results row to `bench/results.csv` and regenerate `bench/RESULTS.md` via `node bench/summarize.mjs`.
4. Update the harness row above with the exact harness version, model name, date, and link to the recorded run.
