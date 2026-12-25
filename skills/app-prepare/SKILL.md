---
name: app-prepare
description: Curate project skills and design or update the subagent roster, together or independently. Kurasi skill proyek dan susun atau ubah roster subagent.
---

# Prepare Project Skills and Subagents

Follow the [interaction protocol](references/_shared-interaction-protocol.md) and [harness adapters](references/_shared-harness-adapters.md). Reply in the user's language.

- **Workflow preparation.** Use the current architecture and flows for new projects, or the feature brief and existing architecture for features. Run [skill curation](references/curate-skills.md) when the manifest is missing or scope, stack, risks, or harness have materially changed. Then run [roster design](references/design-subagents.md) when the roster is missing or its work, selected skills, or harness have changed. Reuse current results, including empty selections. Return to the existing workflow route and gate.
- **Standalone update.** Run the procedure that matches the request. When both are requested, curate first and then update the roster. When only curation is requested, report role and task references affected by removals or replacements. When only the roster is requested, use the current manifest and repo context. Finish with the updated selections and any unresolved gaps.

The workflow reads `.agents/skills-manifest.json` and the active table in `.agents/subagents/ROSTER.md` at the point of use. Each procedure can update its project files mid-project.
