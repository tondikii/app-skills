# Benchmark Results

Source: `bench/results-template.csv`

> [!NOTE]
> **Awaiting live harness runs — no fabricated results.**
> Copy `bench/results-template.csv` to `bench/results.csv`, run the benchmark procedure in `bench/README.md`, and re-run `node bench/summarize.mjs`.

## Beat-`superpowers` Criteria
1. **Higher or equal median acceptance rate** on each compared scenario (`app-skills` >= `superpowers`).
2. **Lower or equal median interventions** with approval stops within track cap.
3. **Committed E2E & NFR pass rate** higher or equal (`e2e_committed` + `nfr_passed`).

> Interaction and quality comparison for the revised protocol: **not yet run**. Codex and Antigravity versions, model/reasoning settings, repetitions, blind ratings and usage metrics are unavailable; no compatibility or efficiency improvement is claimed. See `bench/README.md` for the required evidence.
