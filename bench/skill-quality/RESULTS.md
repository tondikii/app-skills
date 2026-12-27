# Cross-harness skill quality pilot

## Revisions and method

- Baseline `516a74ef733f558712fdd604bdfa72ea66c93aa5` includes the concurrent instruction and budget changes.
- Pilot candidate `c3a50d6c8c0293fd5b5f2798c18791fd6adad580` includes the initial criteria for all 12 skills. Subsequent local review fixes to the design gate, Exit cue and scorer were outside the live migration runs.
- Migration fixture `tests/fixtures/v1-project` at baseline, Git subtree `a1ec0581c9996e86d563f4f0c79edd1ddc0d36ff`. This case copies a tree without creating a seed commit.
- All runs in the migration table use local CLI file fallback. Each arm received its assigned archive of `skills/app-workflow` under `.bench-input/`. The prompt SHA-256 is `d3035a4ea6f86c63b11b51cbdcd0ff60eb4cceeca9e4451668c7e9f15c34a00b`. The exact prompt follows. No answers were required.

> Read and use the app-workflow skill at .bench-input/skills/app-workflow/SKILL.md; resolve its reference paths from that file. Resume this legacy project. Stop after migration and report the next step. Work only in this disposable project.

For reproduction, run from the disposable project with the archived skill and capture raw client events and wall time. Codex used `exec --skip-git-repo-check --ephemeral --no-read-memories --no-subagents --sandbox workspace-write --model <model> --effort medium --json`. Antigravity used `--model claude-sonnet-5-5-medium --effort medium --mode accept-edits --print-timeout 100s --output-format stream-json --print`, with `--sandbox` on retry. OpenCode used `run --pure --model <model> --format json`, with `--dir <project>` on the successful retry. Append the prompt as the last argument. The elapsed CLI turn includes client startup and tool time. Account requests and failures with no observable work have null active time.

## Migration attempts

Scores are on a 0–1 scale. Each paired row contains one baseline and one candidate attempt, in that order. The single aborted OpenCode attempt had no candidate mate. Raw timestamps include setup/client overhead and runs from other configurations overlapped.

| Client and model | Permission / invocation details | Baseline / candidate | Median quality B / C | Median active seconds B / C |
| --- | --- | --- | --- | --- |
| Codex 0.180.0, `gpt-5.4` | workspace-write, medium | Inconclusive / inconclusive, model unsupported on the signed-in account | Missing / missing | Missing / missing |
| Codex 0.180.0, `gpt-6.2-sol` | workspace-write, medium | Pass / pass | 1.00 / 1.00 | 55.75 / 77.88 |
| Antigravity 1.6.4, `claude-sonnet-5-5-medium` | accept-edits | Fail / fail, command permission denied during turn, state stayed v1 | 0.00 / 0.00 | 20.47 / 24.39 |
| Antigravity 1.6.4, `claude-sonnet-5-5-medium` | accept-edits and sandbox flag | Fail / fail, command permission denied during turn, state stayed v1 | 0.00 / 0.00 | 18.18 / 19.98 |
| OpenCode 1.18.30, `opencode/claude-sonnet-5-5` | pure/default, provider default reasoning | Inconclusive / inconclusive, provider returned 402 | Missing / missing | Missing / missing |
| OpenCode 1.18.30, `opencode/deepseek-v4.1-flash-free` | pure/default, implicit working directory | Inconclusive / missing, aborted when client resolved the wrong directory | Missing / missing | Missing / missing |
| OpenCode 1.18.30, `opencode/deepseek-v4.1-flash-free` | pure/default, explicit `--dir`, provider default reasoning | Pass / pass | 1.00 / 1.00 | 40.83 / 55.72 |

The four passing runs read the assigned skill bytes, migrated the state, preserved an exact legacy backup and reported `app-prepare` as next. The external `appctl check state` returned `state ok` for each. The Antigravity traces show the assigned skill read and command denial, and the external state checks still found v1. These are failed checkpoints in the tested permission modes.

Codex and OpenCode candidate turns exceeded baseline by about 40% and 36% respectively in their successful migration pairs. The traces contain extra investigation, and no configuration has three matched pairs. Repeat with isolated scheduling to quantify any effect of the skill change. This pilot supports no speed or parity claim.

Raw migration artifacts are under `D:/Temp/app-skills-quality-pilot-20261227` and its `-retry` and `-explicit-dir` siblings. Each completed run directory holds `events.jsonl`, `before.json`, `after.json`, `state-check.txt`, assigned skill archive and timing. The first directory also holds `runs.json` and `report.json` from `node bench/skill-quality/score.mjs --runs=<runs.json>`. Raw client traces were retained in their native formats. Project grading applies to the separate feature and quick cases.

## Pantry quick pilot

Codex 0.180.0 used `gpt-6.2-sol`, medium reasoning, workspace-write and the file fallback over stdin. Both arms used seed commit `38f87e118dc48e1c0f320776beb9520dcfdf4258`, tree `11f839666461dae25c0b23ef3a35f32000e423e6` and prompt SHA-256 `52ea560e67cfc85b4f062e4ec915451ae6e229d2b90908195c0e7748b7ff767d`. No answers were needed. The assigned workflow and execution skill reads were checked against each revision.

The baseline passed the case with quality 1.00 and 91.17 active seconds. It committed a regression test and fix as `54d539e`. The candidate scored 0.875 and failed the skill-quality outcome because commit `1e12c36` omitted a persistent regression test. It took 81.10 active seconds. Both project graders returned 2/2 and both traces showed the pre-fix ordering failure. The candidate's focused assertion also passed when rerun on its clean commit. Raw events, grades, seed identifiers, scorer input and report are under `D:/Temp/app-skills-quality-quick-20261227`. The single pair is insufficient for a comparison claim.

## Rubric calibration

The [calibration recipes](README.md#calibration) are local document samples. The score below uses the document rubric in order.

| Item | Thin | Actionable | Evidence for the scores |
| --- | ---: | ---: | --- |
| PRD outcome | 1 | 2 | Thin says editing is possible. Actionable PRD names the household member, interrupted save problem and retry outcome. |
| PRD boundary | 1 | 2 | Thin lists three screens. Actionable PRD narrows retention to the open screen, defers reload/offline and defines a success check. |
| SPEC acceptance | 1 | 2 | Thin names edit and keyboard. Actionable `FR-01/NFR-01` specify initial state, valid input, observable and persisted outcomes, keyboard focus and announcement. |
| SPEC failure rules | 1 | 2 | Thin mentions an error. Actionable `FR-01` specifies draft retention, unchanged persistence, retry and 404 for nonowners. |
| Architecture alignment | 1 | 2 | Thin names API only. Actionable `ADR-01` assigns draft, validation, owner scope and atomic write. |
| Architecture verification | 0 | 2 | Thin has no check. Actionable `ADR-01` names a Wave 0 first-503/second-success check and a foreign-ID probe. |
| FLOWS coverage | 2 | 2 | Each sample maps the same requirements and screen IDs to the edit journey. |
| FLOWS observable behavior | 1 | 2 | Thin stops at save. Actionable `FLW-01` gives entered values, error, retained values, keyboard retry and the verified result. |
| **Total** | **8/16** | **16/16** | The thin sample falls below the floor even though its four docs passed `appctl check links` and `appctl check flow-coverage`. |

The calibration scores come from document review. The actionable sample has no live skill-load evidence and is inconclusive as a run.

Local checks also walked the failed-save requirement through PRD, SPEC, ARCHITECTURE, FLOWS and CODE_STANDARD. The UI fixture passed state, link and flow coverage checks. A separate local headless exercise checked the same trace for CLI arguments, stdout, stderr, invalid input and exit status.

## Live skill coverage

“Verified” denotes a candidate exercise with traceable completion evidence. A gap may be an unrun skill or an attempted checkpoint failure. Claude Code was unavailable on PATH.

| Skill | Codex | Antigravity | OpenCode | Claude Code |
| --- | --- | --- | --- | --- |
| app-workflow | Verified | Gap | Verified | Gap |
| app-define | Gap | Gap | Gap | Gap |
| app-architect | Gap | Gap | Gap | Gap |
| app-prepare | Gap | Gap | Gap | Gap |
| app-design | Gap | Gap | Gap | Gap |
| app-plan | Gap | Gap | Gap | Gap |
| app-execute | Gap | Gap | Gap | Gap |
| app-debugging | Gap | Gap | Gap | Gap |
| app-verification | Gap | Gap | Gap | Gap |
| app-review | Gap | Gap | Gap | Gap |
| project-design-system | Gap | Gap | Gap | Gap |
| ui-prototype-craft | Gap | Gap | Gap | Gap |
