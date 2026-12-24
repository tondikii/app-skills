<!-- SHARED FILE: edit in /shared, then run `node scripts/sync-shared.mjs`. Do not edit copies. -->
# Harness Adapters

Read only the column for the harness you are running in. If unsure, use the Fallback column.

| Capability | Antigravity | Claude Code | Codex | OpenCode | Fallback |
|---|---|---|---|---|---|
| Ask user | `ask_question` | `AskUserQuestion` | `request_user_input` (Plan mode; Default mode only with experimental flag*) | `question` | One text question per turn |
| Task list | `update_steps` | `TodoWrite` | `update_plan` | `todowrite` | Checklist in `docs/tasks/` |
| Subagent | `invoke_subagent` | Task tool + `.claude/agents/*.md` | `.codex/agents/*.toml` | `.opencode/agents/*.md` (`mode: subagent`) | Do the work inline |
| View image | read the image file / browser | Read (image file) | `view_image` | read (image file) | Describe DOM + metrics only; say you cannot see it |
| Browser | browser subagent | Playwright | Playwright | Playwright | Playwright CLI |
| Project instructions | `AGENTS.md` | `CLAUDE.md` containing `@AGENTS.md` | `AGENTS.md` | `AGENTS.md` | `AGENTS.md` |
| Project skills dir | `.agents/skills` | `.claude/skills` | `.agents/skills` | `.agents/skills` | `.agents/skills` |
| Session hook (optional) | `.agents/hooks.json` (`SessionStart`) | `.claude/settings.json` (`SessionStart`) | `AGENTS.md` fallback directive | `.opencode/plugins/app-skills-session.mjs` | Run `appctl.mjs status` manually |

\* Codex flag `default_mode_request_user_input` is **experimental** (stage UnderDevelopment, off by default; verified 2026-12-24 in `openai/codex`). Never depend on it: if `request_user_input` is missing or errors, use the one-question-per-turn text fallback.
Optional opt-in: `codex features enable default_mode_request_user_input`, or set `default_mode_request_user_input = true` under `[features]` in `~/.codex/config.toml`.

## Notes

- Subagent availability varies by harness version. If dispatch is unavailable or fails, run the task inline; never stall.
- Parallel work is allowed only on disjoint files.
- Verify tool names against your harness docs if a call fails; do not guess repeatedly.
