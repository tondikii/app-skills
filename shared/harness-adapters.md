<!-- SHARED FILE: edit in /shared, then run `node scripts/sync-shared.mjs`. Do not edit copies. -->
# Harness Adapters

Read only your harness column (default: **Fallback**).

| Capability | Antigravity | Claude Code | Codex | OpenCode | Fallback |
|---|---|---|---|---|---|
| Ask user | `ask_question` | `AskUserQuestion` | `request_user_input`* | `question` | 1–4 numbered Qs/turn |
| Task list | `update_steps` | `TodoWrite` | `update_plan` | `todowrite` | Checklist in `docs/tasks/` |
| Subagent | `invoke_subagent` | Task + `.claude/agents/*.md` | `.codex/agents/*.toml` | `.opencode/agents/*.md` | Run inline |
| View image | read file / browser | Read image | `view_image` | read image | DOM/metrics only |
| Browser | browser subagent | Playwright | Playwright | Playwright | Playwright CLI |
| Instructions | `AGENTS.md` | `CLAUDE.md` (`@AGENTS.md`) | `AGENTS.md` | `AGENTS.md` | `AGENTS.md` |
| Skills dir | `.agents/skills` | `.claude/skills` | `.agents/skills` | `.agents/skills` | `.agents/skills` |
| Hook *(opt)* | `.agents/hooks.json` | `.claude/settings.json` | `AGENTS.md` directive | `.opencode/plugins/app-skills-session.mjs` | `appctl.mjs status` |

\* Native question tools accept 1–4 independent questions per call. Fallback to a numbered card (`1)–4)`) in one text turn if `request_user_input` is unavailable (experimental opt-in details in `docs/COMPATIBILITY.md`).

## Notes

- If subagent dispatch is unavailable or fails, run inline; never stall. Parallel writers require disjoint paths.
- Where subagent model selection is supported, prefer a fast/economical model for read-only search/linting and keep the primary model for implementation and security review.
