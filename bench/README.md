# Benchmark Kit (`bench/`)

See the [skill quality benchmark](skill-quality/README.md) for the shared rubric and cross-harness pilot.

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

For each of web-mvp, brownfield-feature and pantry-quick, run three matched baseline/candidate pairs. Alternate order: baseline first in pairs 1 and 3, candidate first in pair 2. Pin the exact skill commit, harness version, model, reasoning, fixture commit, brief, scripted answers, cache conditions and completion criteria for each pair. Keep traces and artifact evidence. Record failed or incomplete baseline runs rather than dropping them; if the baseline cannot achieve equivalent functionality, use a separately identified functional-fix-only commit as the optimization comparator.

Record total input, cached input and output tokens, active and user-wait minutes, elapsed minutes, tool calls, interventions, retries and approval stops. Use `NA` when unavailable; do not infer a zero. Assess `quality` against the same requirements, applicable tests, visual quality, accessibility and approval compliance for both sides. Instruction bytes must reflect files actually read, not merely files available.

The paired summary requires all three comparable pairs and passing quality on both sides. The initial targets are at least 20% fewer instruction bytes on quick and feature, at least 15% fewer total input/output tokens and 10% less active time, with full-track tokens and active time no worse. Missing evidence is inconclusive, never a pass.

## Planned cross-harness comparison

No comparable Codex/Antigravity live runs have been recorded for this change. Record harness and skill versions, model and reasoning settings, identical starting fixtures, briefs and scripted answers, and separately the original user model configuration. Run at least three repetitions per configuration and ten interaction scenarios per harness, including native blocking/nonblocking and text fallback, empty answers, refusals, explicit defaults, interruptions, gate approval, and multi-question bundling / premature drafting before answer incidents. Preserve complete normalized traces and report violations and inconclusive runs separately.

Compare artifacts at the same stage using blinded ratings for requirement and task coverage, visual quality, accessibility and tested functionality. Record active and user-wait time separately, input/output tokens if available, actions, screenshots, failures and interventions. Report medians and missing data. Accept an efficiency claim only if comparable runs show lower cost or time without reduced quality or compliance; otherwise report the result as inconclusive. No compatibility improvement is claimed without this evidence.

## Design workflow comparison

The pre-change baseline had 17 mobile-local-db and 32 fullstack-web catalog sources, three direction mockups before selection and 2–3 hero screens by default. Five retrieval tests passed. Registering two separate same-named uploads produced one file and one manifest entry. Token and timing baselines are unavailable.

Record the design work in two intervals. The first ends when the user selects references. Measure context bytes, reference images and contact sheets actually opened, interaction rounds, tokens where available, active time and user wait. Confirm there is no newly authored prototype HTML prior to selection. The second interval runs through the Architecture+Design handoff and includes follow-up screenshot work in app-execute. Record the same measures, screen/flow/state coverage, theme and viewport samples, and findings. Compare both workflows at matched scope and include extra prototype and execution captures. Record protocol byte counts and catalog row counts separately from live cost. The plan estimates 42–48% less core procedure text, with 53% and 75% fewer first-query rows at the eight-source cap for mobile and full-stack web. A ten-screen project can still take longer because the new default includes all ten screens. Report measured timing and token changes only after comparable live runs. The three updated procedure files total about 9 KB in UTF-8, before the handoff and check templates.

The implementation smoke test used six captures per scenario and two contact sheets each. The web scenario used public documentation and demos. The mobile scenario used the Indonesian App Store region. Both exercised selection before prototype authoring with scripted decisions. The handoff fixture exercised the scoped UI flows, both viewport and theme samples, and a linked production filter control. These are workflow checks. Token, active-time and user-wait comparisons require live benchmark runs.
