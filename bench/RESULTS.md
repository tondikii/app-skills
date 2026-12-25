# Benchmark Results

Source: `bench/results-template.csv`

> [!NOTE]
> **Awaiting live harness runs — no fabricated results.**
> Copy `bench/results-template.csv` to `bench/results.csv`, run the benchmark procedure in `bench/README.md`, and re-run `node bench/summarize.mjs`.

## Beat-`superpowers` Criteria
1. **Higher or equal median acceptance rate** on each compared scenario (`app-skills` >= `superpowers`).
2. **Lower or equal median interventions** with approval stops within track cap.
3. **Committed E2E & NFR pass rate** higher or equal (`e2e_committed` + `nfr_passed`).

## Baseline and Candidate

Live comparison pending. Complete three matched pairs per scenario.

## Static instruction-size snapshot

UTF-8 bytes after CRLF-to-LF normalization, from Git commits. These are file sizes, not observations of what an agent actually read; linked references and project context are excluded.

| Core skill | Baseline 292cd1a | Candidate 036b48a |
|---|---:|---:|
| app-workflow | 4,574 | 2,706 |
| app-define | 3,921 | 3,413 |
| app-architect | 4,188 | 4,188 |
| app-design | 3,363 | 3,447 |
| app-prepare | 1,483 | 1,326 |
| app-plan | 6,081 | 2,277 |
| app-execute | 7,549 | 3,307 |
| Total | 31,159 | 20,664 |

The seven entry files are 33.7% smaller. This does not establish the 20% actual-read target for quick or feature, or the token, active-time, visual, accessibility, and approval-compliance targets. Those require the matched live runs and artifact grading described in the benchmark procedure. The candidate uses additional conditional reference files, so entry-file savings cannot be treated as session savings.

## Verification snapshot

On Windows, Node 22.18.0 passed the release check, including 77 discovered tests and 48 offline routing cases. Node 18.20.8 passed 49 helper, installation, adapter and evaluation smoke tests. These tests ran in a working tree containing other uncommitted changes; they are not a substitute for checking the final commit in CI. Installed adapter tests and offline fallback cases are smoke evidence, not live compatibility claims for Antigravity, Claude Code or OpenCode.
