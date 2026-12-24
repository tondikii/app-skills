# Automated Evals (`evals/`)

Three-layer evaluation suite for `app-skills` v2. All scripts use Node >= 18 built-ins with zero external dependencies.

## Layer 1 — Trigger & Routing Eval (`eval-triggers.mjs`)
Validates `evals/triggers.json` (>= 36 EN + ID prompts across `full`, `feature`, `quick`, `resume`, `migrate`, all core skills, both design add-ons, and negative non-triggers), checks pairwise Jaccard description overlap (`<= 0.45`), and verifies trigger F1 (`>= 0.85`) and negative false-positive rate (`<= 0.10`).

```bash
# Offline (runs in CI)
node evals/eval-triggers.mjs --mode=offline

# Optional live CLI run against a real harness
node evals/eval-triggers.mjs --mode=live --harness=claude --limit=10 --out=evals/reports/latest.json
```

## Layer 2 — Protocol Compliance Grader (`grade-compliance.mjs`)
Checks git safety (no tracked `.env`, active work off `main`), `.agents/decisions.md` 4-column table validity, and optional transcript rules (approval stop caps, question quota `<= 1` per turn, verification command `exitCode === 0` before completion claims).

```bash
node evals/grade-compliance.mjs --project=/path/to/app --track=full --transcript=/path/to/transcript.jsonl
```

## Layer 3 — Project Artifact Grader (`grade-project.mjs`)
Runs `appctl.mjs check all`, verifies scenario-specific artifacts (`web-mvp`, `mobile-mvp`, `brownfield-feature`), and optionally runs `npm test`.

```bash
node evals/grade-project.mjs --scenario=web-mvp --project=/path/to/app --run-tests
node evals/grade-project.mjs --scenario=brownfield-feature --project=/path/to/app --json
```
