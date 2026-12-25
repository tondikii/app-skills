# Design Project Subagents

1. **Inventory:** read active scope/architecture, `.agents/skills-manifest.json`, and existing `.agents/subagents/ROSTER.md`. Reuse existing definitions that fit.
2. **Split sparingly:** create roles only for specialist work, independent review, or disjoint parallel writers. Small/CLI projects may use an empty roster (`--roles=`).
3. **Author definitions** in `.agents/subagents/<role>.md`:
   - Frontmatter: `name`, `description`, `mode: read-only|read-write`.
   - Body: phase, dispatch trigger, responsibilities, allowed write paths (or none; require explicit `Files` list if task-dependent), manifest skills, compact return contract (`status | commit SHA | files | command/exit summary | findings`).
   - Preserve user-authored definitions/adapters; flag conflicts instead of overwriting.
4. **Install & render adapters:** `node <app-plan-dir>/scripts/install-project-kit.mjs --roles=<names> --harness=<active-harness>` (seeds missing [kit roles](../../app-plan/assets/project-kit/subagents), updates managed table in `ROSTER.md`, emits harness adapters).
5. **Record notes:** log reviewed scope, manifest changes, and harness outside the managed table. Confirm no duplicate responsibility and disjoint write paths for concurrent roles. Report changed roles and actual agent dispatch counts (0 for inline).
