---
name: app-debugging
description: Use when diagnosing any failing test, broken build, crash, or unexpected runtime behavior before proposing or applying a code fix.
---

# Debugging Protocol

1. **Batch + reproduce:** in turn 1, read failing file, test, and `git diff` in parallel, and run the exact failing command once. Cannot reproduce? Report it and stop.
2. **Narrow:** isolate the smallest input, file, or test case from relevant code and recent `git log`.
3. **Hypothesize:** state one root-cause hypothesis and how to disprove it.
4. **RED:** write or adjust a test that fails for that exact bug reason; confirm it fails.
5. **GREEN:** fix the root cause within linked repo standards and boundaries.
6. **Verify:** chain regression, affected checks and diff check. Report smallest failing input, hypothesis result and observed RED to GREEN evidence.
7. **3-strike rule:** after 3 distinct failed attempts, stop with the failing command, evidence, and next hypothesis.

## Red Flags — STOP

| Impulse | Action |
|---|---|
| Editing code before reproducing | Reproduce and observe the failure first |
| Stacking multiple speculative fixes | Test one root-cause hypothesis at a time |
| Disabling checks/tests to go green | Fix the root cause or stop at strike 3 |
