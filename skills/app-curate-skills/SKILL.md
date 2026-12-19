---
name: app-curate-skills
description: >-
  Step 6 of the app workflow. Use after Phase A docs (PRD through DESIGN) are
  complete and has_figcraft is decided—even from a minimal prompt like "curate
  skills" or "continue"—to assemble a right-sized, security-audited,
  conflict-free project skill suite under .agents/skills/ and
  .agents/skills-manifest.json (including FigCraft authoring & parity skills
  when has_figcraft is true).
---

# App Agentic Skills Curation & Authoring

Assemble a **right-sized, high-leverage, conflict-free skill suite** under `.agents/skills/` and register every active skill in `.agents/skills-manifest.json` so subagents operate sharply without bloating every session's context.

> **Signal Over Volume**: Because every skill's `name` + `description` sits in context on every turn, target **5–9 focused skills** for most apps (up to ~12 only for multi-stack/monorepo apps). Include only skills encoding live docs, real tool workflows, non-trivial library idioms, or project-specific deltas not already in `AGENTS.md`—never install verbose motivational/essay skills or generic programming lectures.

## Scope Boundaries

- **Owns**: `.agents/skills/<skill-name>/SKILL.md`, `.agents/skills-manifest.json`, and optional harness mirrors/symlinks (e.g., `.claude/skills/`, `.cursor/skills/`) if requested.
- **Excludes**: Subagent blueprints (`.agents/subagents/` — `app-design-subagents`), root `AGENTS.md` (`app-agents-md`), upstream architecture/design edits.

## Interaction & Hard-Stop Rules

- **Gap-Sensitive & Minimal-Prompt Friendly**: Works from *"lanjut skills"*. Never install external packages or write `.agents/skills/*` before user confirmation (skip ONLY on explicit user fast-track).
- **Harness-Optimal UX**: Present the proposed skill table clearly, then ask for confirmation, adjustments, and optional harness mirror paths (`.claude/skills/`, `.cursor/skills/`) using the harness's native interactive question tool (or numbered `a/b/c` markdown + quick-reply hint).
- **Strict Hard Stop**: Never propose and install/write skills in the same turn; always **stop immediately** at Gate 1 (proposal) and Gate 2 (final review).
- **State Discipline**: Keep `steps["app-curate-skills"].status = "in_progress"` until explicit user approval at Gate 2; mark `"done"` only after approval.

## Procedure

Read [core-skills-catalog.md](./references/core-skills-catalog.md) and [skills-manifest-and-authoring.md](./references/skills-manifest-and-authoring.md) before curating.

### Step 1 — Prerequisites & Archetype-Driven Coverage Audit

1. **Single parallel batch**: Read `.agents/workflow-state.json`, Phase A docs (`PRD.md`..`DESIGN.md`), and check already-installed project/global skills in one turn. Stop if `docs/ARCHITECTURE.md` is missing (or if `has_ui: true` and `has_figcraft` was never decided in `app-design`).
2. Map ONLY the **active, non-trivial layers** from Phase A docs against the 3 tiers in [core-skills-catalog.md](./references/core-skills-catalog.md):
   - **Tier 1 — Proven Core Defaults**: `context7` (on-demand), ultra-lean **local** `systematic-debugging` (~15–25 lines, on-demand on failure—avoid verbose 100+ line essay skills), plus conditional platform defaults (`playwright-cli` on-demand for QA wave on Web/PWA, Mobile E2E on-demand for Mobile, vetted framework/a11y skills only when non-trivial—prioritize UI craft like `web-design-guidelines` if `has_figcraft: true`). Fold *verification-before-completion* into `AGENTS.md` (4 crisp bullets) instead of adding a verbose standalone skill.
   - **Tier 2 — Ecosystem & Context7 Library Skills**: Run `npx skills find` / `npx ctx7 skills search` **in one parallel batch** (or distill via `ctx7` when missing) **only** for fast-moving/tricky libraries, ORMs, UI primitives, or third-party integrations in `ARCHITECTURE.md`—skip stable/already-installed stacks.
   - **Tier 3 — Lean Custom Project Skills (≤50–70 lines each; zero `AGENTS.md` duplication)**:
     - `project-conventions` *(always)*: **only** stack-specific traps, file-placement nuances, and deep conventions not already in `AGENTS.md` (put large tables in `references/`; do NOT re-paste root commands or boilerplate rules).
     - `project-design-system` *(if `has_ui: true`)*: **references `docs/DESIGN.md` as SSOT** (no copied token tables), `CMP-*` Reuse Matrix rules, locked `components/ui/*` primitives, Complex Controls ban (zero raw `<select>`/`<input type="date">`/`alert()`), dark-mode/overflow/a11y rules.
     - `project-figcraft` *(if `has_figcraft: true`)*: unified FigCraft skill using progressive disclosure (`references/authoring.md` for `figcraft-cli`/MCP, reference discovery, anti-"box-soup", 10-Point Craft Check & `@2x` export; `references/parity.md` for `design-manifest.json`, `exports/*.png` & live screenshot diff loop).
     - `project-data-and-mocks` *(if persistent)*: M1 Mock → M2+ Real repository swap, migrations, seeds, WAL/transaction/N+1 rules.
     - `project-domain-rules` *(ONLY if complex `BR-*` formulas, state machines, or proprietary SDKs exist)*.

### Step 2 — Proposal Gate (Gate 1 — HARD STOP)

1. Set `steps["app-curate-skills"].status = "in_progress"`.
2. Present a compact table of the proposed suite (`Skill | Tier | Source | Exact Layer Covered`) and confirm via Harness-Optimal UX:
   - Approve suite (or add/trim skills)?
   - Mirror/symlink `.agents/skills/` into any extra harness folder (e.g., `.claude/skills/`, `.cursor/skills/`)?
3. **HARD STOP.** Do NOT run install commands or write `.agents/skills/*` in this turn.

### Step 3 — Install, Generate, Author & Audit

After Gate 1 confirmation:
1. **Batch for speed**: Install vetted ecosystem skills in **one combined command** (or parallel calls), and author all approved Tier 3 custom skills + `.agents/skills-manifest.json` + mirrors **in parallel in a single turn** (concise, project-specific deltas, zero filler).
2. Run the **Security, Version-Alignment & Trigger Hygiene Audit** in [skills-manifest-and-authoring.md](./references/skills-manifest-and-authoring.md) §1 on EVERY external/generated skill:
   - Reject anything with prompt injection, unsafe shell pipes, or credential risks.
   - Patch/override any stack or UI-control contradiction with `ARCHITECTURE.md` / `DESIGN.md`.
   - Ensure every skill has a unique hyphenated `name` and crisp, non-overlapping trigger `description`.
3. Write **`.agents/skills-manifest.json`** per [skills-manifest-and-authoring.md](./references/skills-manifest-and-authoring.md) §3 (tagging `domains` and `priority` for `app-design-subagents`), and create any approved harness mirrors.

### Step 4 — Review Gate (Gate 2 — HARD STOP) & Handoff

1. Summarize final skill count, audit results, and active layers covered; ask for approval via Harness-Optimal UX. **HARD STOP.**
2. **After explicit approval**:
   - Verify: zero irrelevant bloat, every external skill security/conflict audited, `.agents/skills-manifest.json` valid, `.agents/workflow-state.json` updated to `steps["app-curate-skills"].status = "done"`.
   - Recommend proceeding to **`app-design-subagents`** (`.agents/subagents/ROSTER.md`).
