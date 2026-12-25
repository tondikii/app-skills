---
name: app-debugging
description: Use when diagnosing any failing test, broken build, crash, or unexpected runtime behavior before proposing or applying a code fix.
---

# Debugging Protocol

1. **Reproduce:** run the exact failing command/flow and record output. Cannot reproduce? Report it and stop.
2. **Narrow:** isolate the smallest input, file, or test case from relevant code and recent `git diff`/`git log`.
3. **Hypothesize:** state one root-cause hypothesis and how to disprove it.
4. **RED:** write or adjust a test that fails for that exact bug reason; confirm it fails.
5. **GREEN:** fix the root cause within linked repo standards and boundaries.
6. **Verify:** re-run the new test and affected checks (quiet flags); inspect the diff.
7. **3-strike rule:** after 3 distinct failed attempts, stop with the failing command, evidence, and next hypothesis.

## Red Flags — STOP

| Impulse | Action |
|---|---|
| Editing code before reproducing | Reproduce and observe the failure first |
| Stacking multiple speculative fixes | Test one root-cause hypothesis at a time |
| Disabling checks/tests to go green | Fix the root cause or stop at strike 3 |
