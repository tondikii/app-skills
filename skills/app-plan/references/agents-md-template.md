# `AGENTS.md` Templates

Target **50-80 lines** (hard max **100**), verified with `node .agents/bin/appctl.mjs check agents`. Every backticked file path must exist.

## 1. Root `AGENTS.md`

````markdown
# AGENTS.md — <Project Name>

> `<app_archetype>` | `<Single | Monorepo>` (`ui:<bool>`, `be:<bool>`, `addon:<none|figcraft|opendesign>`) | `<stack & pkg manager>`

## 1. SSOT Map (Read Only Needed Sections)
- `docs/PRD.md` (scope) | `docs/SPEC.md` (`FR`/`BR`/`NFR`) | `docs/ARCHITECTURE.md` (tree, boundaries, DB, ADRs)
- `docs/FLOWS.md` (`SCR`/`FLW`) | `DESIGN.md` (tokens, `CMP-*`, controls) *(if UI)* | `docs/design/screens/` *(if UI)*
- `docs/tasks/INDEX.md` (milestones) | `README.md` | `.agents/subagents/ROSTER.md` | `.agents/decisions.md`

## 2. Hard Guardrails
1. **Boundaries**: `docs/ARCHITECTURE.md` §§6-7; zero cross-feature internal imports/cycles; domain-agnostic `components/ui/`.
2. **DRY**: Inspect shared layers before write; **Rule of Two**; single-source schemas.
3. **UI Controls** *(if UI)*: Follow `DESIGN.md` tokens and locked `components/ui/` primitives. On web, ban raw `<select>`, `<input type="date">`, `alert()`/`confirm()`, clipped menus. Use task deep links for states and behavior. Compare matching viewport and theme PNGs in `docs/design/screens/`.
4. **Standards**: IDs `<fmt>`, UTC ISO-8601, money `<unit>`, typed errors, no silent `catch {}`, structured logs (no stray `console.log`/`print`).
5. **Repo Seam** *(if persistent)*: UI calls repository interfaces only (zero hardcoded mock arrays).
6. **Verification Gate**: Never claim done/pass/fixed without running the fresh command (exit `0` + output). No `@ts-ignore`, unchecked `any`, skipped tests, or lint disables.

## 3. Git Safety
- Work on milestone branch `m<n>-<slug>` or fix branch `fix/<slug>` branched from `main`.
- **Never commit directly to `main`** and **never force-push**.
- Zero committed secrets or `.env`; atomic commits per task; confirm destructive git/DB ops.

## 4. Token & Skill Discipline
- Load `.agents/skills/*` on demand (`app-debugging`, `app-verification`, `app-review`, `project-design-system`, `project-conventions`).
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

## 2. Optional Scoped Monorepo `apps/<app>/AGENTS.md` (~15-20 lines)
```markdown
# AGENTS.md — `apps/<app-name>`
Inherits [../../AGENTS.md](../../AGENTS.md).
- **Stack / Traps**: `<framework; thin routes / server-only rules>`
- **Commands**: `<dev / targeted typecheck / lint / test / build>`
```

## 3. Claude Code Pointer (`CLAUDE.md`)
Created automatically by `install-project-kit.mjs --harness=claude` (or `all`):
```markdown
@AGENTS.md
```
