# Root `AGENTS.md`, Scoped Monorepo & Harness Pointer Templates

> Used by `app-agents-md`. Target **~60–100 lines** (hard max **120**)—auto-loaded on every turn of every session/subagent, so every cut line compounds savings.

## 1. Template: Root `AGENTS.md`

````markdown
# AGENTS.md — <Project Name>

> **Profile**: `<app_archetype>` | `<Single | Monorepo>` (`ui:<bool>`, `be:<bool>`, `figcraft:<bool>`)
> **Stack**: <Locked stack & package manager>

## 1. SSOT Map (Read Only Needed Sections)
- Scope/Archetype: `docs/PRD.md` | Rules (`FR`/`BR`/`NFR`): `docs/SPEC.md`
- Architecture/Tree/Standards: `docs/ARCHITECTURE.md` | Screens/Flows (`SCR`/`FLW`): `docs/FLOWS.md`
- Tokens/`CMP-*`/Controls *(if UI)*: `docs/DESIGN.md` | FigCraft *(if used)*: `docs/design/design-manifest.json` & `exports/`
- Tasks: `docs/tasks/INDEX.md` | Skills: `.agents/skills-manifest.json` | Subagents: `.agents/subagents/ROSTER.md`

## 2. Hard Guardrails
1. **Structure & Boundaries**: Follow `docs/ARCHITECTURE.md` §§6–7. Zero cross-feature internal imports, zero cycles, domain-agnostic `components/ui/` *(monorepo: `apps/* → packages/*` only; keep HTTP `req`/`res` in transport)*.
2. **DRY**: Inspect shared layers (`components/ui/`, `components/shared/`, `hooks/`, `schemas/`, `lib/`) before writing. Enforce **Rule of Two** and single-source schemas.
3. **Interactive UI Controls** *(omit if no UI)*: Use locked `components/ui/*` primitives. **Banned**: raw `<select>`, `<input type="date">`, `alert()`/`confirm()`, non-portaled clipped menus. *(If `has_figcraft`, inspect `exports/<SCR>.png` before UI work.)*
4. **Standards**: IDs `<format>`, UTC ISO-8601, money `<minor units/Decimal>`, typed errors, zero silent `catch {}`, structured logs (no stray `console.log`/`print`).
5. **Mock→Real Seam** *(omit if stateless)*: UI calls repository interfaces only—no hardcoded mock arrays in components.
6. **Evidence Before Claims (Verification Gate)**: Never claim done/passing/fixed without running the fresh command and confirming exit code `0` + output. Never silence errors with `@ts-ignore`, unchecked `any`, skipped tests, or lint disables. Use `context7` for uncertain versioned APIs.
7. **Security & Git**: No committed secrets/`.env`; atomic commits; ask before destructive git/DB ops (`reset --hard`, `DROP TABLE`, `push --force`).

## 3. Token & Skill Discipline
- **Do NOT re-read `AGENTS.md`** if already auto-injected. Load `.agents/skills/*` **on demand** for the active wave only (never read `playwright-cli` before QA wave).
- **Silent-on-Pass**: Use quiet flags below; redirect verbose install/build logs to a temp file and inspect tail only on exit ≠ `0`. Inner tasks run targeted tests/package checks only—full suite runs once at Exit Gate.
- **Skills** (`.agents/skills-manifest.json`): Core: `context7`, `systematic-debugging`, `project-conventions` | UI: `<...>` | Data/QA: `<...>`
- **Subagents** (`.agents/subagents/ROSTER.md`): Default sequential/reused-role execution; **finish Wave 0 before Wave 1**. Read-only audits are diff-scoped (`BASE..HEAD`).

## 4. Verified Commands (Quiet / Errors-Only Flags)
```bash
# Dev
<dev command>

# Quality Gates (must exit 0; filter to affected package during inner tasks)
<typecheck>   # e.g. turbo typecheck --output-logs=errors-only
<lint>        # e.g. eslint --quiet ...
<format:check>
<unit test>   # e.g. vitest run --reporter=dot
<integration test> && <e2e test>
<production build>
```

## 5. Execution & Escalation
- Run active milestones via `app-execute-milestone` (`docs/tasks/INDEX.md`), stopping at the verified boundary with a Manual User Test Script. Back-sync `docs/*.md` if user feedback changes spec/UX.
- Pause mid-milestone **only** for missing external secrets/services, irreversible external actions, genuine product ambiguity not in `docs/`, or 3 failed recovery attempts.
````

## 2. Optional Scoped Monorepo Template (`apps/<app>/AGENTS.md` — ~20–30 lines)
```markdown
# AGENTS.md — `apps/<app-name>`
Inherits [../../AGENTS.md](../../AGENTS.md).
- **Stack**: `<sub-app framework & runtime>`
- **Local Traps**: `<e.g., thin routes; server-only boundaries>`
- **Commands**: `<dev / targeted typecheck / lint / test / build>`
```

## 3. Optional 3-Line Harness Pointer (`CLAUDE.md` / `GEMINI.md`)
```markdown
# Project Agent Instructions
Read and strictly follow [AGENTS.md](./AGENTS.md) as the single source of truth for project guardrails, skills, subagents, and commands.
```
