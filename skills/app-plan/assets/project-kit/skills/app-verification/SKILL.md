---
name: app-verification
description: Use when about to claim any task, bugfix, test suite, build, or milestone is complete, passing, fixed, or ready for approval.
---

# Verification Before Completion

Run the verifying command in the current turn after the last edit before claiming pass/done/fixed/clean.

1. **Fresh chained evidence:** run **1 chained command** after the last edit covering all required gates + exit code (prior/cached results never count).
2. **Exact facts:** report snapshot, command, exit code and outcome. Include failing tail or why a check was blocked/unavailable.
3. **Right scope:** targeted tests + diff check for inner tasks; full suite, CI checks, and diff review for Exit Gate.
4. **No cheating:** never add `@ts-ignore`, `any`, lint disables, or `.skip`.
5. **Visual claims:** open screenshots in 1 parallel batch before claiming visual correctness; otherwise state DOM/metric checks only.

## Red Flags — STOP

| Impulse | Action |
|---|---|
| Saying "should pass" or reusing an older commit | Run the command on the current snapshot |
| Summarizing without exact command + exit code | Include exact command, exit code, counts |
| Claiming UI "looks right" without opening PNG | Open the PNG or report DOM/metrics only |
