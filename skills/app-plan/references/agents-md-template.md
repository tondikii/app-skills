# `AGENTS.md` Templates

Hard limit: **100 lines**. Verify via `node .agents/bin/appctl.mjs check agents` (validates resolving paths and links). If root `AGENTS.md` contains `<!-- app-skills:bootstrap-agents -->` (emitted during `app-prepare` on greenfield repos), replace/upgrade it with the full template below (adding `DESIGN.md`, `docs/design/screens/`, `docs/tasks/INDEX.md`, `README.md`, Git Safety, Commands, and Execution & Escalation). Preserve existing non-bootstrap repo instructions on brownfield projects; omit UI bullets/links for headless projects.

## 1. Root `AGENTS.md`

````markdown
# AGENTS.md — <Project Name>

> <Application archetype and repo shape>

## 1. SSOT Map (Read Only Needed Sections)
- `docs/PRD.md` | `docs/SPEC.md` (`FR`/`BR`/`NFR`) | `docs/FLOWS.md` (`SCR`/`FLW`)
- [Tech Stack](docs/ARCHITECTURE.md#2-tech-stack) | [Import Boundaries](docs/ARCHITECTURE.md#7-import-boundaries) | [Code Standard](docs/CODE_STANDARD.md) | [Standards Overrides](docs/ARCHITECTURE.md#8-code-standards)
<!-- Brownfield: replace docs/CODE_STANDARD.md link with the repo's existing convention doc. -->
- `DESIGN.md` & `docs/design/screens/` *(if UI)* | `docs/tasks/INDEX.md` | `README.md` | `.agents/subagents/ROSTER.md` & `.agents/decisions.md` *(when present)*

## 2. Hard Guardrails
1. **Standards:** read linked Code Standards + scoped instructions before editing; run automated checks and inspect diff before commit.
2. **Stack:** route dependency, runtime, storage, auth, or deploy changes through `docs/ARCHITECTURE.md` / ADRs and existing approvals.
3. **UI Controls** *(if UI)*: use `DESIGN.md` tokens, locked primitives, prototype deep links, and matching parity PNGs.
4. **Verification:** claim pass/done only with fresh command output and exit codes; report failed/unavailable checks honestly.

## 3. Git Safety
- Branch `m<n>-<slug>` or `fix/<slug>` from `main`; never commit directly to `main` or force-push.
- Zero committed secrets/env; atomic commits; confirm destructive git/DB ops.

## 4. Token & Skill Discipline
- Read `.agents/skills-manifest.json` metadata first; load matching skills only; check active roster at dispatch.
- Session start (fallback without hooks): `node .agents/bin/appctl.mjs inspect` once if state exists.
- Quiet flags; temp-log verbose runs and inspect tail only on failure.

## 5. Commands
```bash
<dev>
<typecheck>
<lint>
<format:check>
<unit test>
<e2e test>
<build>
```

## 6. Execution & Escalation
- Execute via `app-execute`; stop at Exit Gate with User Test Script + updated `README.md`.
- Pause mid-milestone only for destructive ops, secrets, external effects, or 3 failed recovery attempts.
````

## 2. Optional Monorepo `apps/<app>/AGENTS.md`
```markdown
# AGENTS.md — `apps/<app-name>`
Inherits [../../AGENTS.md](../../AGENTS.md).
- **Overrides:** <app-specific stack/boundary/standards links and commands with cwd>
```

## 3. Claude Code Pointer (`CLAUDE.md`)
Emitted by `install-project-kit.mjs --harness=claude` (or `all`): `@AGENTS.md`.
