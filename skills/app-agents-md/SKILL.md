---
name: app-agents-md
description: >-
  Step 10 (final setup compilation) of the app workflow. Use after
  docs/tasks/INDEX.md is ready—even from a minimal prompt like "generate
  AGENTS.md" or "continue"—to compile all Phase A/B artifacts, non-negotiable
  guardrails, curated skills, specialist subagents, and verified CLI commands
  into a lean root AGENTS.md (plus optional scoped monorepo AGENTS.md and
  3-line CLAUDE.md pointer).
---

# App Root `AGENTS.md` Synthesis & Guardrail Compilation

Compile Phases A and B into an ultra-lean, high-signal root **`AGENTS.md`** (**target ~80–150 lines**, never >180 lines) serving as the operating command center for every session, orchestrator, and subagent.

> **Index, Not Copy**: Because `AGENTS.md` loads into context on **every session**, treat it strictly as **SSOT Pointers + Hard Guardrails + Exact Commands**—never paste full specs, DB schemas, token tables, skill bodies, or subagent prompts into it.

## Scope Boundaries

- **Owns**: Root `AGENTS.md`, optional ultra-lean (~20–30 line) `apps/<app>/AGENTS.md` ONLY for multi-stack/polyglot monorepos, and optional 3-line `CLAUDE.md`/`GEMINI.md` pointer ONLY if requested.
- **Excludes**: Detailed docs, skill bodies, subagent prompts, and task plans (remain strictly in `docs/` and `.agents/`).

## Interaction & Hard-Stop Rules

- **Zero Unnecessary Friction**: Because all inputs are already user-approved SSOT docs from Steps 1–9, draft directly unless an existing `AGENTS.md` has conflicting custom rules (in which case ask how to preserve/merge and **HARD STOP** first).
- **Harness-Optimal UX**: At the Review Gate, ask for approval/edits AND whether to add an optional 3-line `CLAUDE.md`/`GEMINI.md` pointer using the harness's native interactive question tool (or numbered `a/b/c` markdown + quick-reply hint).
- **Strict Hard Stop**: Keep `steps["app-agents-md"].status = "in_progress"` until explicit user approval; mark `"done"` only after approval.

## Procedure

Read [agents-md-template.md](./references/agents-md-template.md) before drafting.

### Step 1 — Prerequisites & Fact Extraction (Zero Placeholders)

1. Verify required upstream artifacts exist on disk (`PRD.md`, `SPEC.md`, `ARCHITECTURE.md`, `FLOWS.md`, `DESIGN.md` if `has_ui`, `design-manifest.json` if `has_figcraft`, `.agents/skills-manifest.json`, `.agents/subagents/ROSTER.md`, `docs/tasks/INDEX.md`). Stop and flag any missing prerequisite.
2. If root `AGENTS.md` already exists with custom team rules, inspect it first—preserve custom notes under `## Project-Specific Notes` (ask and **HARD STOP** if anything conflicts with Phase A/B docs).
3. Extract exact verified facts:
   - Project snapshot (`app_archetype`, `has_ui`, `has_backend`, `has_figcraft`, repo shape, stack, package manager).
   - **Only existing file paths** (omit `docs/design/` if `has_figcraft: false`; omit backend/DB rules if inapplicable).
   - Compact domain-grouped skills summary (4–6 lines pointing to `.agents/skills-manifest.json`).
   - Compact subagent summary table pointing to `.agents/subagents/ROSTER.md`.
   - Exact CLI commands from `docs/ARCHITECTURE.md` §11 & `docs/tasks/M1-*.md`—cross-checked against existing repo manifests (`package.json`, `pyproject.toml`, `Cargo.toml`, etc.) if present.

### Step 2 — Draft Root `AGENTS.md` & Link Audit

1. Set `steps["app-agents-md"].status = "in_progress"`.
2. Write root `AGENTS.md` following [agents-md-template.md](./references/agents-md-template.md) (stay within ~80–150 lines; omit inapplicable guardrails).
3. If multi-stack/polyglot monorepo, also draft ultra-lean (~20–30 line) `apps/<app>/AGENTS.md` files containing ONLY local stack commands, local traps, and a pointer back to root `AGENTS.md`.
4. Do NOT create `CLAUDE.md` / `GEMINI.md` yet—ask at Step 3.
5. **Audit**: Confirm every referenced file path exists on disk, zero `<placeholder>`/`TBD`/`TODO` tokens remain, and zero contradictions exist with `ARCHITECTURE.md`, `DESIGN.md`, `ROSTER.md`, or `INDEX.md`.

### Step 3 — Review Gate (HARD STOP) & Handoff

1. Summarize root `AGENTS.md` (line count, verified commands, any scoped monorepo files) and ask via Harness-Optimal UX:
   - Approve `AGENTS.md` (or request edits)?
   - Add an optional 3-line `CLAUDE.md` / `GEMINI.md` root pointer file?
2. **HARD STOP.**
3. **After explicit approval** (creating any requested 3-line pointer file):
   - Update `.agents/workflow-state.json` setting `steps["app-agents-md"].status = "done"`.
   - Announce **Phases A & B are 100% complete** and recommend running **`app-execute-milestone`** to build and verify **Milestone 1 (`M1`)**.
