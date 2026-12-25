---
name: app-verification
description: Require fresh command output and exit codes before claiming any task, bugfix, build, or milestone is done, passing, or fixed.
---

# Verification Before Completion

Never claim "done", "passing", "fixed", or "clean" without running the verifying command in the current turn after your last edit.

## Rules

1. **Fresh evidence**: run the command now; cached or earlier results do not count after any file change.
2. **Report exact facts**: command run, exit code, and concise pass/fail summary (e.g., `12 passed, 0 failed`). Paste the failing tail verbatim on failure.
3. **Check the right scope**:
   - Inner task: targeted tests and commands for the affected Code Standards or existing repo rules. Inspect the diff for applicable Review criteria.
   - Milestone exit gate: all applicable architecture and milestone checks, including required CI workflows and diff review. Record evidence for each check.
4. **No cheating**: never add `@ts-ignore`, `any`, lint disables, or `.skip` to make a check pass.
5. **Visual claims**: if you did not open the screenshot image, do not claim it looks right. Report DOM/metric checks only and state the limitation.
