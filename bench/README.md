# Benchmark Kit (`bench/`)

Open, reproducible benchmark comparing `app-skills` against pinned `obra/superpowers` (or previous `app-skills` versions) across harnesses (`Antigravity`, `Codex`, `Claude Code`, `OpenCode`) on identical briefs.

> Live runs require harness accounts. Never fabricate numbers — `bench/RESULTS.md` starts honestly as awaiting live runs.

## Brownfield Fixture Setup (`pantry-base`)
Initialize the deterministic starting commit (`bench-base`) for `brownfield-feature`:

```bash
node bench/init-brownfield-fixture.mjs --out=/tmp/pantry-bench
```

This copies `bench/fixtures/pantry-base/`, initializes git on `main`, commits, tags `bench-base`, and verifies `node --test "tests/*.test.mjs"` passes.

## Comparison Procedure (`app-skills` vs `obra/superpowers`)
1. Pin exact refs in `system_ref` (e.g., `app-skills@v2.0.0`, `obra/superpowers@<commit-sha>`).
2. Start each run from an empty directory (or `/tmp/pantry-bench` reset to `bench-base` for `brownfield-feature`).
3. Paste the scenario brief **verbatim** as the first prompt. Do not add hints.
4. Answer questions only with the scripted answers in the scenario. Record any extra guidance as an intervention.
5. Grade the output structurally with:
   ```bash
   node evals/grade-project.mjs --scenario=brownfield-feature --project=/tmp/pantry-bench --run-tests
   ```
6. Append one row per run to `bench/results.csv` (matching `bench/results-template.csv` header).
7. Summarize medians and beat-`superpowers` criteria:
   ```bash
   node bench/summarize.mjs --input=bench/results.csv --out=bench/RESULTS.md
   ```

## Columns (`results-template.csv`)
| Column | Meaning |
|---|---|
| `system` / `system_ref` | `app-skills` or `superpowers`, plus exact version/SHA |
| `acceptance_passed` / `acceptance_total` | Scenario acceptance checklist score |
| `bugs_remaining` | Defects found in 15 min manual testing |
| `e2e_committed` | `true`/`false` (or `1`/`0`) — E2E suite committed |
| `nfr_passed` | `true`/`false` (or `1`/`0`) — NFR gates passed |
| `tokens_in` / `tokens_out` | Reported by harness (or `NA`) |
| `wall_minutes` | Prompt sent to completion claimed |
| `interventions` | Extra user messages beyond brief + scripted answers |
| `approval_stops` | Pre-code stops for user approval |

## Reading tokens per harness
- **Claude Code**: `/cost` (or `/context`) at the end of the session.
- **Codex**: token summary on exit, or `/status` in the TUI.
- **OpenCode**: `opencode stats` or TUI usage panel.
- **Antigravity**: usage/credits panel for the conversation (or `NA`).

Run each scenario at least twice per configuration and compare medians.

## Planned cross-harness comparison

No comparable Codex/Antigravity live runs have been recorded for this change. Record harness and skill versions, model and reasoning settings, identical starting fixtures, briefs and scripted answers, and separately the original user model configuration. Run at least three repetitions per configuration and ten interaction scenarios per harness, including native blocking/nonblocking and text fallback, empty answers, refusals, explicit defaults, interruptions, gate approval, and the incidents in `temp.md`. Preserve complete normalized traces and report violations and inconclusive runs separately.

Compare artifacts at the same stage using blinded ratings for requirement and task coverage, visual quality, accessibility and tested functionality. Record active and user-wait time separately, input/output tokens if available, actions, screenshots, failures and interventions. Report medians and missing data. Accept an efficiency claim only if comparable runs show lower cost or time without reduced quality or compliance; otherwise report the result as inconclusive. No compatibility improvement is claimed without this evidence.
