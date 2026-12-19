# `AGENTS.md` Templates

> Target **~50–80 lines** (hard max **100**)—paid on every turn of every session/subagent.

## 1. Root `AGENTS.md`

````markdown
# AGENTS.md — <Project Name>

> `<app_archetype>` | `<Single | Monorepo>` (`ui:<bool>`, `be:<bool>`, `figcraft:<bool>`) | `<stack & pkg manager>`

## 1. SSOT Map (Read Only Needed Sections)
- `docs/PRD.md` (scope) | `docs/SPEC.md` (`FR`/`BR`/`NFR`) | `docs/ARCHITECTURE.md` (tree, boundaries, DB, ADRs)
- `docs/FLOWS.md` (`SCR`/`FLW`) | `docs/DESIGN.md` (tokens, `CMP-*`, controls) *(if UI)* | `docs/design/` *(if figcraft)*
- `docs/tasks/INDEX.md` (milestones) | `.agents/skills-manifest.json` | `.agents/subagents/ROSTER.md`

## 2. Hard Guardrails
1. **Boundaries**: `docs/ARCHITECTURE.md` §§6–7; zero cross-feature internal imports/cycles; domain-agnostic `components/ui/`.
2. **DRY**: Inspect shared layers before write; **Rule of Two**; single-source schemas.
3. **UI Controls** *(if UI)*: Locked `components/ui/*` only. **Ban**: raw `<select>`, `<input type="date">`, `alert()`/`confirm()`, clipped menus. *(Inspect `docs/design/exports/<SCR>.png` if figcraft.)*
4. **Standards**: IDs `<fmt>`, UTC ISO-8601, money `<unit>`, typed errors, no silent `catch {}`, structured logs (no stray `console.log`/`print`).
5. **Repo Seam** *(if persistent)*: UI calls repository interfaces only (zero hardcoded mock arrays).
6. **Verification Gate**: Never claim done/pass/fixed without running the fresh command (exit `0` + output). No `@ts-ignore`, unchecked `any`, skipped tests, or lint disables. Use `context7` for uncertain versioned APIs.
7. **Security & Git**: Zero committed secrets/`.env`; atomic commits; confirm destructive git/DB ops.

## 3. Token & Skill Discipline
- Do not re-read `AGENTS.md` if auto-injected. Load `.agents/skills/*` **on demand** for active wave only (never `playwright-cli` before QA).
- **Silent-on-Pass**: Use quiet flags below; temp-log verbose install/build output and read tail only on exit ≠ `0`. Inner tasks run targeted tests/package checks only.
- **Skills**: `<compact group list>` | **Subagents**: sequential/reused-role default; **finish Wave 0 before Wave 1**; diff-scoped audits.

## 4. Commands (Quiet Flags)
```bash
<dev cmd>
<typecheck>        # e.g. turbo typecheck --output-logs=errors-only
<lint>             # e.g. eslint --quiet ...
<format:check>
<unit test>        # e.g. vitest run --reporter=dot
<integration test>
<e2e test>
<build>
```

## 5. Execution & Escalation
- Execute milestones via `app-execute-milestone`; stop at Exit Gate with Manual User Test Script. Back-sync `docs/` on spec/UX changes.
- Pause mid-milestone only for missing external secrets/services, irreversible external actions, unresolvable doc ambiguity, or 3 failed recovery attempts.
````

## 2. Optional Scoped Monorepo `apps/<app>/AGENTS.md` (~15–20 lines)
```markdown
# AGENTS.md — `apps/<app-name>`
Inherits [../../AGENTS.md](../../AGENTS.md).
- **Stack / Traps**: `<framework; thin routes / server-only rules>`
- **Commands**: `<dev / targeted typecheck / lint / test / build>`
```

## 3. Optional 3-Line Pointer (`CLAUDE.md` / `GEMINI.md`)
```markdown
# Project Agent Instructions
Read and strictly follow [AGENTS.md](./AGENTS.md) as the single source of truth for project guardrails, skills, subagents, and commands.
```
