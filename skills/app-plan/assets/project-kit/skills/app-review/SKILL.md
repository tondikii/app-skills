---
name: app-review
description: Use when reviewing a risky task diff, pull request, or milestone branch for spec compliance, architecture boundaries, UI rules, and security.
---

# Diff-Scoped Review

**Never trust the implementer's summary.** Fetch `git diff --stat` + diff in one call and read new files in parallel.

Load applicable rules from `docs/CODE_STANDARD.md` (or existing repo conventions / `docs/ARCHITECTURE.md#8-code-standards`), task links, and repo instructions. Trace changed paths through entry points and boundary owners. Cite actual command outcomes for Automated rules (mark missing evidence unverified).

## Stage 1 — Spec & Contract Compliance
- Every cited `FR-*`, `BR-*`, `NFR-*`, `SCR-*`, `CMP-*`, and acceptance check satisfied?
- Tests exercise real behavior (not mocking away the unit under test)?
- Any unrequested behavior, dead code, or missing error/empty/loading state?

## Stage 2 — Quality, Boundaries & Security
- File responsibilities, allowed dependencies, and locked UI controls respected?
- Trust boundaries validated (input parsing, output encoding, resource authz, secrets, migrations, concurrency, caching)?
- Resource lifecycles and I/O bounded (no leaks/unbounded loops)?

## Output
Group findings by severity (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`) with `file:line`, rule/problem, and concrete fix. Exit gate requires **0 CRITICAL, 0 HIGH** (or report `0 CRITICAL, 0 HIGH` with the exact reviewed range).
