# Design Project Subagents

> **Fast path:** `prepare-project.mjs --harness=<active> --apply` installs the lean default roster (`0` tiny low-risk CLI/libs, Core 3 headless, Core 5 UI) and prints predicate-matched Tier 2 specialists to author below.

1. **Inventory:** active scope/architecture, surfaces, risks, host OS limits, `.agents/skills-manifest.json`, existing `.agents/subagents/ROSTER.md`. Reuse fitting files; preserve user-authored definitions/adapters (flag conflicts).
2. **Select roster via [subagent-catalog.md](subagent-catalog.md):**
   - **Tier 1 (core kit):** `implementer`, `reviewer`, `debugger`; + `ui-designer` if `has_ui` (`>=4` screens / multi-surface disjoint `screens/.../SCR-XX.js`; keep `1–3` inline) and `e2e-qa` if `has_ui` or E2E-wired. Tiny CLI/libs may use `--roles=`.
   - **Tier 2 (specialists):** add only predicate-matched roles earning distinct skills, disjoint parallel ownership, or specialist review. Target **4–6 roles** (merge above 8). Log waivers — never drop silently.
3. **Author** custom specialists in `.agents/subagents/<role>.md` **before** step 4 (kit roles stay generic; pass `2–5` task-matched `Skills:` per brief): frontmatter (`name`, `description`, `mode: read-only|read-write`) + body (phase, trigger, disjoint write paths, skill domain, compact return `status | commit SHA | files | command/exit summary | findings`).
4. **Install & render adapters:** `node <app-plan-dir>/scripts/install-project-kit.mjs --roles=<all-active> --harness=<auto|antigravity|claude|codex|opencode>` (combinable with `--skills=`; updates managed `ROSTER.md` table, emits adapters, prunes stale unmodified managed adapters).
5. **Notes & verify:** outside `<!-- app-skills roster -->`, log scope/harness, skill slices, skipped/waived roles + reason, single-owner paths, parallel-safe pairs, host/OS limits. Verify disjoint write paths and zero duplicate roles; report changes and dispatch count (`0` inline).
