---
name: app-agents-md
description: >-
  Step 10: Compile Phase A/B docs, hard guardrails, verification gate, and
  quiet commands into a lean root AGENTS.md (plus optional CLAUDE.md pointer).
---

# Root `AGENTS.md` Compilation

Compile approved Phase A/B decisions into an ultra-lean root **`AGENTS.md`** (**target ~50–80 lines**, hard max **100**). Auto-loaded on every turn of every session/subagent—**index SSOT docs, never copy them**.

**Scope**: Owns root `AGENTS.md`, optional ~20-line `apps/<app>/AGENTS.md` (multi-stack/polyglot monorepos only), optional 3-line `CLAUDE.md`/`GEMINI.md` pointer (if requested).

**Rules**: Inputs are already approved, so draft directly—ask & **STOP** before editing only if an existing `AGENTS.md` has conflicting custom rules. Use native interactive prompts at Gate 2 (**STOP**). Keep `steps["app-agents-md"].status = "in_progress"` until explicit approval.

## Procedure

Load [agents-md-template.md](./references/agents-md-template.md).

1. **Extract (1 parallel check)**: Verify upstream artifacts on disk + read any existing `AGENTS.md` / manifests together (preserve custom rules under `## Project-Specific Notes`; stop on missing prerequisites or conflicts). Extract archetype flags, **existing paths only** (drop `docs/design/` if `!has_figcraft`), compact skill/subagent pointers, and exact quiet CLI commands from `ARCHITECTURE.md` §11 / `M1-*.md` (cross-checked with manifests). Fold the 4-bullet verification gate directly into `AGENTS.md`.
2. **Draft**: Set `status = "in_progress"`. Write root `AGENTS.md` (and any scoped monorepo `apps/<app>/AGENTS.md`) **in parallel** — stay ~50–80 lines (max 100), omit inapplicable rules. Confirm every path exists, zero `<placeholder>`/`TBD`/`TODO` remain, and zero contradictions exist.
3. **Review Gate (STOP) & Handoff**: Show line count, verified commands, and any scoped files; ask approve/edit and whether to add a 3-line `CLAUDE.md`/`GEMINI.md` pointer (**STOP**). On approval, write pointer if requested, set `status = "done"`, and recommend **`app-execute-milestone`** for **`M1`**.
