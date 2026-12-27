# Design Project Subagents

> **Fast path:** `prepare-project.mjs --harness=<active> --apply` selects and installs the lean default roster (`0` roles for tiny low-risk CLI/libs, Core 3–4 otherwise) and prints any predicate-matched Tier 2 specialists to author below.

1. **Inventory:** read active scope/architecture, surfaces, risks, host OS limits, `.agents/skills-manifest.json`, and existing `.agents/subagents/ROSTER.md`. Reuse fitting definitions; preserve user-authored files/adapters (flag conflicts instead of overwriting).
2. **Select lean roster from [subagent-catalog.md](subagent-catalog.md):**
   - **Tier 1 (core kit):** `implementer`, `reviewer`, `debugger`; plus `ui-designer` if `has_ui` *(inline `1–3` screens; parallel `>=4`/multi-surface disjoint `screens/.../SCR-XX.js`)* and `e2e-qa` if `has_ui` or E2E-wired. Tiny low-risk CLI/libs may use `--roles=` (inline).
   - **Tier 2 (specialists):** add only predicate-matched roles earning distinct skill subsets, disjoint parallel ownership, or parallel specialist review (`frontend-engineer`, `backend-engineer`, `mobile-engineer`, `data-engineer`, `security-auditor`, `ai-engineer`, `platform-ops`, `codebase-explorer`). Typical target: **4–6 roles** (merge above 8). Never silently drop triggered roles — log user waivers and tradeoffs.
3. **Author definitions** in `.agents/subagents/<role>.md`:
   - Keep kit templates generic/reusable; pass task-matched `Skills:` in each brief (2–5 skills, never whole manifest).
   - Create custom specialist `.md` files **before** step 4: frontmatter (`name`, `description`, `mode: read-only|read-write`) + body (phase, trigger, disjoint write paths or empty, skill domain, compact return `status | commit SHA | files | command/exit summary | findings`).
4. **Install & render adapters:** `node <app-plan-dir>/scripts/install-project-kit.mjs --roles=<all-active> --harness=<auto|antigravity|claude|codex|opencode>` (use `auto` or `antigravity` for Fallback CLI; combinable with `--skills=`; updates managed `ROSTER.md` table, emits adapters, prunes stale unmodified managed adapters).
5. **Record notes & verify:** outside `<!-- app-skills roster -->`, log scope/harness, skill slices, skipped/waived roles + reason, single-owner paths, parallel-safe pairs, and host/OS limits. Confirm disjoint write paths and zero duplicate roles; report changes and dispatch counts (0 inline).
