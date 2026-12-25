---
name: app-review
description: Two-stage diff-scoped code review. Checks spec compliance first, then code quality and security, by reading the actual git diff instead of trusting implementer claims.
---

# Diff-Scoped Review

**Never trust the implementer's summary.** Read `git diff` (and newly created files) yourself.

Read applicable Code Standards in `docs/ARCHITECTURE.md` and the task's standards links. Use root and scoped repo instructions, referenced conventions, architecture sections, and tool config where available. These sources also cover legacy projects without Code Standards.

Trace changed paths through their entry points and boundary owners. For each applicable Review rule inspect the cited diff and behavioral evidence. Use actual command outcomes for Automated rules and report missing evidence as unverified.

## Stage 1 — Spec & Contract Compliance
- Does the diff satisfy every cited `FR-*`, `BR-*`, `NFR-*`, `SCR-*`, `CMP-*`, and task acceptance check?
- Are tests actually exercising the behavior (not mocking away the unit under test)?
- Any unrequested behavior, leftover dead code, or missing error/empty/loading state?

## Stage 2 — Quality, Boundaries & Security
- Inspect each applicable Review rule against the actual diff and new files. Check file responsibilities, allowed dependencies, and the chosen UI controls where relevant.
- Inspect changed trust boundaries for input validation, safe outputs, access to the affected resources, and secret exposure. Where the diff changes migrations, writes, or caching, check the documented upgrade, consistency, and invalidation policies.
- Inspect modified resource lifecycle and I/O for leaks or unbounded work.
- Cite the applicable rule and the changed line when reporting a standards finding. Scope findings to the reviewed changes.

## Output
List findings grouped by severity (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`) with `file:line`, problem, and concrete fix. Exit gate requires **0 CRITICAL, 0 HIGH**. If none, say `0 CRITICAL, 0 HIGH` with the exact diff scope reviewed.
