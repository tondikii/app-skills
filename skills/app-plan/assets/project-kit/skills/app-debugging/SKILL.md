---
name: app-debugging
description: Reproduce a bug, form one hypothesis, write a failing test, apply the minimal fix, and verify no regression before reporting done.
---

# Debugging Protocol

Follow these steps in order. Do not stack guesses.

1. **Reproduce**: run the exact command or flow that fails and record the output. If it cannot be reproduced, say so and stop.
2. **Narrow**: isolate the smallest input, file, or test case that triggers it. Read the relevant code and recent `git diff`/`git log` lines; do not skim the whole repo.
3. **Hypothesize**: state one root-cause hypothesis in a sentence and how you will disprove it.
4. **Failing test (RED)**: write or adjust a test that fails for the exact bug reason. Run it and confirm it fails.
5. **Minimal fix (GREEN)**: read the applicable standards linked from the task or repo instructions. Fix the root cause within those boundaries.
6. **Verify**: re-run the new test and checks for the affected rules (quiet flags). Inspect the fix against the applicable Review criteria.
7. **Three-strike rule**: if 3 focused attempts fail to fix or explain the bug, stop and report what you tried, what the evidence shows, and the likely next step.
