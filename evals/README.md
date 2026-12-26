# Automated Evals (`evals/`)

Three-layer evaluation suite for `app-skills` v2. All scripts use Node >= 18 built-ins with zero external dependencies.

## Layer 1 — Trigger & Routing Eval (`eval-triggers.mjs`)
Validates `evals/triggers.json` (>= 36 EN + ID prompts across `full`, `feature`, `quick`, `resume`, `migrate`, all core skills, and negative non-triggers) plus `evals/triggers-holdout.json` schema. Enforces pairwise Jaccard description overlap (`<= 0.35`), TF-IDF description retrieval against actual `SKILL.md` YAML descriptions (`top-2 >= 50%` on EN main + holdout prompts), offline trigger F1 (`>= 0.85`), and negative false-positive rate (`<= 0.10`).

Holdout semantic routing is evaluated in `--mode=live` (never overfit with offline regexes). Live trace parsing extracts skill/reference reads across Codex, Claude Code, OpenCode, and Antigravity and emits `instruction_bytes`, `files_read`, and `duplicate_shared_reads`.

```bash
# Offline (runs in CI)
node evals/eval-triggers.mjs --mode=offline

# Optional live CLI run against a real harness
node evals/eval-triggers.mjs --mode=live --harness=codex --limit=10 --out=evals/reports/latest.json
```

## Layer 2 — Protocol Compliance Grader (`grade-compliance.mjs`)
Checks git safety (no tracked `.env`, active work off `main`), `.agents/decisions.md` 4-column table validity, and optional normalized transcript rules (approval stop caps, question quota `<= 4` independent decisions per turn, wait-for-answer, gate approval, verification command `exitCode === 0` before completion claims).

```bash
node evals/grade-compliance.mjs --project=/path/to/app --track=full --transcript=/path/to/transcript.jsonl
```

## Layer 3 — Project Artifact Grader (`grade-project.mjs`)
Runs `appctl.mjs check all`, verifies scenario-specific artifacts (`web-mvp`, `mobile-mvp`, `brownfield-feature`, `pantry-quick`), and optionally runs `npm test`.

```bash
node evals/grade-project.mjs --scenario=web-mvp --project=/path/to/app --run-tests
node evals/grade-project.mjs --scenario=pantry-quick --project=/path/to/pantry --run-tests --json
```

## Transcript evidence contract

`grade-compliance.mjs` accepts JSON arrays or JSONL normalized events in chronological order. A complete recording begins with `{"kind":"trace_metadata","complete":true,"captures":["questions","answers","tools","file_changes","turns","gates"]}`. Record `native_question` (or `tool_call` with a question tool name and its `arguments.questions`), assistant text, user answers, `question_result`, `tool_call`, `command`, `file_change`, `turn_end`, `approval_stop`, and `gate_pass`. Annotate each question with `decision_count` after human review: punctuation and array length cannot reliably establish semantic independence. Mark gate questions with `gate:true` or `approval_stop`; record a separate explicit user approval before `gate_pass`. Blank responses, interruptions, and unrecognized approval do not establish approval. A trace missing coverage, an answer, or semantic annotations is inconclusive, never a pass. Exit codes: 0 pass, 1 observed failure, 2 inconclusive. This normalized format requires an adapter for each actual harness; raw logs are not assumed complete.
