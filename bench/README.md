# Benchmark kit

Use this kit to compare app-skills versions (v1 vs v2) and harnesses (Antigravity, Codex, Claude Code, OpenCode) on identical briefs. You run it yourself, because it needs harness accounts.

## Procedure
1. Start from an empty directory (or the fixture named in the scenario). Install the skill version under test.
2. Paste the scenario brief **verbatim** as the first prompt. Do not add hints.
3. Answer questions only with the scripted answers in the scenario. If the agent asks something else, answer "use your recommendation" and count it as an intervention.
4. Stop when the agent claims completion. Then run the scenario's acceptance checks and fill one row in `results-template.csv`.

## Metrics
| Column | How to get it |
|---|---|
| `acceptance_passed` / `acceptance_total` | Scenario checklist, run by you |
| `bugs_remaining` | Defects you find in 15 minutes of manual use |
| `tokens_in` / `tokens_out` | See below |
| `wall_minutes` | Prompt sent → completion claimed |
| `interventions` | Every message you send beyond the brief and scripted answers |
| `approval_stops` | Turns where the agent stopped for approval before the first code |

## Reading tokens per harness
- **Claude Code**: `/cost` (or `/context`) at the end of the session.
- **Codex**: the token summary printed on exit, or `/status` in the TUI.
- **OpenCode**: session stats (`opencode stats`) or the usage shown in the TUI.
- **Antigravity**: the usage or credits panel for the conversation. If it isn't shown, record `NA`.

Run each scenario at least twice per configuration and compare medians. Single runs vary a lot.
