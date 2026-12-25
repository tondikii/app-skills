# Benchmark Results

Source: `bench/results.csv`

## Median Results

| Scenario | System | Harness | Model | Runs | Acceptance % | Bugs | E2E | NFR | Wall (m) | Interventions | Stops |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|

## Beat-`superpowers` Criteria Check

- No matched `(scenario, harness, model)` pairs comparing `app-skills` vs `superpowers` yet.

## Baseline and Candidate

| scenario | system | system_ref | harness | harness_version | model | reasoning | fixture | brief_ref | answers_ref | cache | criteria_ref | Runs | Quality failures | Input | Cached input | Output | Active (m) | User wait (m) | Total (m) | Tool calls | Retries | Interventions | Instruction bytes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| pantry-quick | baseline | 292cd1a | codex | 0.180.0 | default | default | ad0cda4 | bench/scenarios/pantry-quick.md | bench/scenarios/pantry-quick.md | cold | evals/grade-project.mjs | 3 | 0 | 88050 | 81778 | 658 | 0.9 | 0 | 0.9 | 5 | 3 | 0 | NA |
| pantry-quick | candidate | f48ddf0 | codex | 0.180.0 | default | default | ad0cda4 | bench/scenarios/pantry-quick.md | bench/scenarios/pantry-quick.md | cold | evals/grade-project.mjs | 3 | 0 | 74434 | 67813 | 605 | 1.0 | 0 | 1.0 | 4 | 1 | 0 | NA |

### Matched comparison

- pantry-quick / codex / 0.180.0 / default / default / ad0cda4 / bench/scenarios/pantry-quick.md / bench/scenarios/pantry-quick.md / cold / evals/grade-project.mjs **FAIL**. total tokens 15.5% reduction (target 15%), active time -3.2% reduction (target 10%), instruction bytes NA (target 20%).
