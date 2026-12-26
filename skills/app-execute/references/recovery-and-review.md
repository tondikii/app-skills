# Verification, Diff Review & Recovery

- **Single chained quiet verification & reuse:** chain dependent checks into **one command** with quiet flags (`--reporter=list`, `--silent`), temp-log long runs, and read only failing excerpts/tail. Record exact commit, command, exit code, and prerequisites. Reuse a passing result **only** when commit, command, environment, fixtures, and tools all match verbatim.
- **After a fix:** rerun the failed check first, refresh affected integration checks, then run the full applicable suite against the final snapshot.
- **Two-pass diff review:**
  1. *Behavior & spec:* verify planned outcomes, error paths, and proof that tests exercise them.
  2. *Quality & standards:* verify layer boundaries, security/privacy rules, shared contracts, and regression risk.
  Resolve every acceptance gap and `CRITICAL`/`HIGH` finding before completion.
- **3-strike recovery rule:** distinguish regression vs pre-existing failure vs missing prerequisite; reproduce and form a concrete hypothesis before editing. Track at most **3 distinct failed recovery attempts** per issue across lead + agents; at the limit, preserve the failing command + evidence and stop.
