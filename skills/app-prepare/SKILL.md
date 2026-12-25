---
name: app-prepare
description: Select or update project skills and subagent roles when scope, stack, risk or harness needs change.
---

# Prepare Project Skills and Subagents

Follow the [interaction protocol](references/_shared-interaction-protocol.md).

- **Workflow preparation.** Use current architecture and flows or the active feature brief and affected architecture sections. Run [skill curation](references/curate-skills.md) and [roster design](references/design-subagents.md) when their outputs are missing or relevant scope, stack, risks, skills or harness inputs change. Record the input paths and relevant constraints in the existing handoff so later phases can reuse decisions. Reuse explicit empty selections. Return to the existing route and gate.
- **Standalone update.** Run the procedure that matches the request. When both are requested, curate first and then update the roster. When only curation is requested, report role and task references affected by removals or replacements. When only the roster is requested, use the current manifest and repo context. Finish with the updated selections and any unresolved gaps.

The workflow reads `.agents/skills-manifest.json` and the active table in `.agents/subagents/ROSTER.md` at the point of use. Each procedure can update its project files mid-project.
