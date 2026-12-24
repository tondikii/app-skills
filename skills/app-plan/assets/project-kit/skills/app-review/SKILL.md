---
name: app-review
description: Two-stage diff-scoped code review. Checks spec compliance first, then code quality and security, by reading the actual git diff instead of trusting implementer claims.
---

# Diff-Scoped Review

**Never trust the implementer's summary.** Read `git diff` (and newly created files) yourself.

## Stage 1 — Spec & Contract Compliance
- Does the diff satisfy every cited `FR-*`, `BR-*`, `NFR-*`, `SCR-*`, `CMP-*`, and task acceptance check?
- Are tests actually exercising the behavior (not mocking away the unit under test)?
- Any unrequested behavior, leftover dead code, or missing error/empty/loading state?

## Stage 2 — Quality, Boundaries & Security
- Architecture boundaries respected (no cross-feature internal imports, thin routes, UI calls repo interfaces only)?
- Locked UI primitives used (no banned raw controls on web, no clipped overlays)?
- Standards: strict types, typed errors, no silent `catch {}`, no stray `console.log`/`print`, UTC time, minor-unit money.
- Security: validated inputs, parameterized queries, resource-level authz, no secrets or `.env` leaked, safe output encoding.
- Performance / leaks: unclosed listeners, N+1 queries, unbounded loops.

## Output
List findings grouped by severity (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`) with `file:line`, problem, and concrete fix. Exit gate requires **0 CRITICAL, 0 HIGH**. If none, say `0 CRITICAL, 0 HIGH` with the exact diff scope reviewed.
