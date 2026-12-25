# `AGENTS.md` Templates

Keep the instructions concise (hard max **100 lines**). Run `node .agents/bin/appctl.mjs check agents` and verify the linked sections exist. Include commands supported by the project or scheduled in its approved Wave 0. Include only links and backticked paths that resolve.

- **New projects**. Use the headings and links below to route agents to the selected tech stack, import graph, and scoped Code Standards in the project architecture.
- **Existing projects**. Merge the relevant pointers into the current instructions. Preserve scoped instructions and established convention files. Link the actual architecture sections or convention files that apply. Where conventions are enforced through tooling alone, point to the active config or commands. Use the same approach for headless projects, omitting UI guidance and links.

## 1. Root `AGENTS.md`

````markdown
# AGENTS.md — <Project Name>

> <Application archetype and repo shape>

## 1. SSOT Map (Read Only Needed Sections)
- `docs/PRD.md` (scope) | `docs/SPEC.md` (`FR`/`BR`/`NFR`)
- [Tech Stack](docs/ARCHITECTURE.md#2-tech-stack) (approved runtimes, dependencies and deployment) | [Import Boundaries](docs/ARCHITECTURE.md#7-import-boundaries) (layer ownership)
- `docs/FLOWS.md` (`SCR`/`FLW`) | `DESIGN.md` (tokens, `CMP-*`, controls) *(if UI)* | `docs/design/screens/` *(if UI)*
- `docs/tasks/INDEX.md` (milestones) | `README.md` | `.agents/subagents/ROSTER.md` | `.agents/decisions.md`

## 2. Hard Guardrails
1. **Code Standards**. Before planning, editing or reviewing code, follow the task links, read the rules for the affected paths and flows, and apply scoped repo instructions. Run the applicable automated checks and verify the relevant rules against the diff before commit. Record command outcomes and review evidence. [Code Standards](docs/ARCHITECTURE.md#8-code-standards)
2. **Stack changes**. Check the approved stack and affected ADRs when adding dependencies or changing runtime, storage, identity, or deployment. Record consequential changes in the project architecture and route them through the workflow's existing approval.
3. **UI Controls** *(if UI)*. Follow the tokens and locked primitives in `DESIGN.md`. Use the task's prototype links for controls and states. Compare matching viewport and theme PNGs in `docs/design/screens/`.
4. **Verification Gate**. Claim pass or completion only with fresh evidence. Preserve the configured checks and report failed or unavailable checks as unverified.

## 3. Git Safety
- Work on milestone branch `m<n>-<slug>` or fix branch `fix/<slug>` branched from `main`.
- **Never commit directly to `main`** and **never force-push**.
- Zero committed secrets or `.env`; atomic commits per task; confirm destructive git/DB ops.

## 4. Token & Skill Discipline
- Read `.agents/skills-manifest.json` when present and load selected skills only for matching phases and triggers. Check the active roster at dispatch.
- **Session start (Codex / fallback without hooks):** run `node .agents/bin/appctl.mjs status` once if workflow state exists.
- Use quiet flags; temp-log verbose install/build output and read the tail only on failure.

## 5. Commands
```bash
<dev cmd>
<typecheck>
<lint>
<format:check>
<unit test>
<e2e test>
<build>
```

## 6. Execution & Escalation
- Execute via `app-execute`; stop at the Exit Gate with the User Test Script and updated `README.md`.
- Pause mid-milestone only for destructive ops, secrets/credentials, effects outside the repo, or 3 failed recovery attempts.
````

## 2. Optional Scoped Monorepo `apps/<app>/AGENTS.md`

Add scoped instructions when the app has its own rules or commands. Link the host project's applicable sections and identify the difference by path or operation. Adjust link paths to the file's location.
```markdown
# AGENTS.md — `apps/<app-name>`
Inherits [../../AGENTS.md](../../AGENTS.md).
- **Stack and boundaries**. <App-specific entry points or runtime constraints. Link the relevant architecture sections.>
- **Code Standards**. <Applicable per-app rule links, narrower scope, or existing convention file.>
- **Commands**. <App-specific dev and verification commands, including the working directory.>
```

## 3. Claude Code Pointer (`CLAUDE.md`)
Created automatically by `install-project-kit.mjs --harness=claude` (or `all`):
```markdown
@AGENTS.md
```
