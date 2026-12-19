---
name: app-curate-skills
description: >-
  Step 6: Curate, install, author, and security-audit a right-sized project
  skill suite under .agents/skills/ and .agents/skills-manifest.json.
---

# App Skills Curation (`.agents/skills/`)

Assemble **5–9 focused skills** (~12 max for monorepo/polyglot), defaulting to `priority: "on-demand"` so every turn stays lean.

**Scope**: Owns `.agents/skills/*/SKILL.md`, `.agents/skills-manifest.json`, optional harness mirrors (`.claude/skills/`, `.cursor/skills/`). Excludes subagents (`app-design-subagents`) and `AGENTS.md` (`app-agents-md`).

**Rules**: Never install packages or write `.agents/skills/*` before Gate 1 confirmation (skip only on explicit fast-track defaults). Use native interactive prompts with `(Recommended)` first (numbered `a/b/c` fallback). **HARD STOP** at Gate 1 and Gate 2. Keep `steps["app-curate-skills"].status = "in_progress"` until Gate 2 approval.

## Procedure

Load [core-skills-catalog.md](./references/core-skills-catalog.md) and [skills-manifest-and-authoring.md](./references/skills-manifest-and-authoring.md).

1. **Audit (1 parallel batch)**: Read `.agents/workflow-state.json`, Phase A docs (`PRD`..`DESIGN`), and check already-installed skills. Stop if `ARCHITECTURE.md` is missing (or `has_ui: true` with `has_figcraft` undecided).
   - Map ONLY active, non-trivial layers across Tier 1 (core defaults), Tier 2 (run `npx skills find` / `npx ctx7 skills search` in parallel ONLY for fast-moving/tricky libs), and Tier 3 (≤50–70 line project-delta custom skills, never copying `AGENTS.md`).
2. **Gate 1 — Proposal (STOP)**: Set `status = "in_progress"`. Show `Skill | Tier | Source | Layer Covered` and ask: approve/trim suite, and mirror to extra harness folder(s)? **STOP.**
3. **Install, Author & Audit**: Install vetted external skills in **one batched command**; author approved Tier 3 skills + `.agents/skills-manifest.json` + mirrors **in parallel in 1 turn**. Audit every external/generated skill per `skills-manifest-and-authoring.md` §1 (security, version fit, trigger hygiene, zero `ARCHITECTURE.md`/`DESIGN.md` contradictions).
4. **Gate 2 — Review (STOP) & Handoff**: Summarize final count, audit results, and covered layers; ask approve/edit (**STOP**). On approval, set `status = "done"` and recommend **`app-design-subagents`**.
