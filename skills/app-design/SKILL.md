---
name: app-design
description: Choose visual references with the user, build one interactive HTML prototype, and hand off Google-format DESIGN.md at the Architecture+Design gate.
---

# App Design

Follow the [interaction protocol](references/_shared-interaction-protocol.md) and [harness adapters](references/_shared-harness-adapters.md). Reply in the user's language.

Before reference research, prototyping or accessibility checks, read the current `.agents/skills-manifest.json` and active table in `.agents/subagents/ROSTER.md` when present. Load only skills whose design phase and triggers match the work. Dispatch a current role when specialization, independent review, or disjoint parallel work helps. Supply scope, owned paths, applicable skills and required evidence from its canonical definition. Reuse an agent for related work and continue inline when subagents are unavailable. Keep reference selection and the design gate with the lead.

Before changing state, use [appctl](../app-workflow/scripts/appctl.mjs) at `.agents/bin/appctl.mjs`. Run `node .agents/bin/appctl.mjs migrate` for v1 or `node .agents/bin/appctl.mjs bootstrap` for missing/incomplete v2 state, review provisional defaults against the [schema](../app-workflow/references/state-schema.md), and preserve existing gates. Run `node .agents/bin/appctl.mjs check state` before each transition. Resolve malformed state or unknown versions without assuming approval. If Node is unavailable, check manually and report the limitation.

1. Read workflow state, `docs/SPEC.md` (product, locale, copy, theme), `docs/FLOWS.md` (screen and flow inventory, states), and `docs/ARCHITECTURE.md` (production primitives) in one batch. Stop for missing `FLOWS.md`. For headless projects follow the skip rule unless the user requested a CLI format spec. Set `steps["app-design"].status = "skipped"` and proceed to the architecture-only gate.
2. Use [reference discovery](references/visual-reference-discovery.md) to gather 6–10 candidates, view contact sheets and present a scored 3–5 reference shortlist. Ask for one decision and stop. Write prototype HTML only after explicit selection. For a feature, reuse approved references for the entire UI delta. Run discovery if the feature calls for a redesign or has no usable approval evidence.
3. Write root [DESIGN.md](references/design-md-template.md) and export tokens with `node <skill-dir>/scripts/export-tokens.mjs DESIGN.md docs/design/prototype/tokens.css` (add `--tailwind` when applicable). Build `docs/design/prototype/index.html` using the [prototype protocol](references/prototype-protocol.md) and [motion, anti-slop, and platform craft](references/motion-and-anti-slop.md). Cover the entire UI inventory in full track and every affected screen, flow and state in feature track. Use the approved project theme or default to light and dark. Follow the selected add-on's contract when configured.
4. Run the project check script, view the captures, and compare them beside selected references. Resolve critical issues within two critique rounds and regenerate only affected PNGs. Document remaining findings.
5. Summarize the prototype link, representative viewed captures, tested `SCR/FLW/CMP` coverage, viewport/theme and remaining findings. **Full:** include the stack at Architecture+Design, ask approve/edit and wait. After approval mark design done and set `gates.architecture_design = true`. **Feature:** mark the delta drafted (`done`) and pass the evidence to Brief + Plan for one approval.
