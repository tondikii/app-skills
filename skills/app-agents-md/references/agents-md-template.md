# Root `AGENTS.md`, Scoped Monorepo & Harness Pointer Templates

> Used by `app-agents-md`. Target **~80–150 lines** for root `AGENTS.md`—an index + hard guardrails + verified commands, never a copy of `docs/`.

## 1. Template: Root `AGENTS.md`

````markdown
# AGENTS.md — <Project Name>

> **Summary**: <1-sentence app purpose.>
> **Profile**: `<app_archetype>` | `<Single Repo | Monorepo>` (`has_ui: <bool>`, `has_backend: <bool>`, `has_figcraft: <bool>`)
> **Stack**: <Locked stack & package manager from docs/ARCHITECTURE.md>

## 1. SSOT Documentation Map (Read Before Acting)
| Need | File |
| :--- | :--- |
| Product scope, users, archetype & non-goals | `docs/PRD.md` |
| Requirements (`FR-*`), rules (`BR-*`), targets (`NFR-*`) | `docs/SPEC.md` |
| Topology, DB ERD, contracts, folder tree, standards | `docs/ARCHITECTURE.md` |
| Screens (`SCR-*`), per-screen IA, user flows (`FLW-*`) | `docs/FLOWS.md` |
| Tokens, layout archetypes, `CMP-*`, complex controls *(if UI)* | `docs/DESIGN.md` |
| Visual artboards, PNGs & manifest *(only if `has_figcraft: true`)* | `docs/design/design-manifest.json` & `docs/design/exports/` |
| Milestone roadmap, waves, atomic tasks & user test scripts | `docs/tasks/INDEX.md` |
| Curated skills & specialist subagent roster | `.agents/skills-manifest.json` & `.agents/subagents/ROSTER.md` |

## 2. Non-Negotiable Guardrails
1. **Structure & Import Boundaries**: Follow `docs/ARCHITECTURE.md` §§6–7 strictly. Zero cross-feature internal imports, zero circular deps, domain-agnostic `components/ui/` *(keep HTTP `req`/`res` out of backend services; monorepos `apps/* → packages/*` only)*.
2. **DRY — Inspect & Reuse Before Write**: Check shared layers (`components/ui/`, `components/shared/`, `hooks/`, `schemas/`, `lib/`) first; enforce **Rule of Two** and single-source schemas *(or OpenAPI/Proto codegen)*.
3. **Proper Interactive UI Controls** *(omit if `has_ui: false`)*: Use locked `components/ui/*` primitives (`Select`, `Combobox`, `DatePicker`, `Dialog`, `Drawer`, `Table`, `Toast`). **Banned**: raw `<select>`, `<input type="date">`, `alert()`/`confirm()`, clipped non-portaled menus. *(If `has_figcraft: true`, inspect `docs/design/exports/<SCR>.png` before coding UI and verify parity after.)*
4. **Cross-Cutting Standards**: IDs `<format>`, UTC ISO-8601 stored, money `<minor units/Decimal>`, typed errors, zero silent `catch {}`, structured logging (zero stray `console.log`/`print`).
5. **Mock→Real Repository Seam** *(omit if stateless)*: Feature code calls repository interfaces only—never hardcode mock arrays inside UI components.
6. **Live Docs & Zero Hacks**: Query `context7` (`ctx7`) for version-sensitive APIs; never silence errors with `@ts-ignore`, unchecked `any`, skipped tests, or disabled lint rules.
7. **Security & Git Hygiene**: Never commit secrets or `.env` files; keep atomic commits; never run destructive git/DB actions (`reset --hard`, `DROP TABLE`, `push --force`) without explicit user approval.

## 3. Curated Skills (`.agents/skills/`)
Load progressively by domain (metadata in `.agents/skills-manifest.json`):
- **Core**: `context7`, `project-conventions`, `systematic-debugging`, `verification-before-completion`
- **UI / Design** *(if UI)*: `project-design-system`, `<stack UI skills>`, `project-figcraft-parity` *(if FigCraft)*
- **Data / Backend / QA**: `project-data-and-mocks` *(if DB)*, `playwright-cli` *(if Web)* / `<mobile E2E>`, `<stack skills>`

## 4. Specialist Subagents (`.agents/subagents/ROSTER.md`)
| Role | Mode | Owned Scope | Parallel Rule |
| :--- | :--- | :--- | :--- |
| `foundation-tooling-engineer` | `writer` | Root configs, `config/`, `schemas/`, `lib/` | Wave 0 |
| `design-system-engineer` *(if UI)* | `writer` | `styles/`, `components/ui/`, `components/shared/` | Wave 1 |
| `<feature / backend / db roles>` | `writer` | `<disjoint paths from ROSTER.md>` | Disjoint paths only |
| `<qa roles>` | `writer` | `tests/**` | QA Wave |
| `<code/security/visual auditors>` | `read-only` | Blocking audit (`0 CRITICAL / 0 HIGH`) | Parallel Gate |
| `<recovery roles>` | `writer` (scoped) | Self-healing on build/test failures | On-demand |

## 5. Verified Commands
```bash
# Dev
<dev command>

# Mandatory Quality Gates (all must exit 0)
<typecheck> && <lint> && <format:check>
<unit test> && <integration test> && <e2e test>
<production build>
```

## 6. Execution, Doc Sync & Escalation
- Execute active milestones continuously via `app-execute-milestone` (`docs/tasks/INDEX.md`), stopping at the verified milestone boundary with a Manual User Test Script.
- Back-sync `docs/*.md` immediately whenever user feedback changes specs, flows, or design.
- Stop mid-milestone **only** for missing external secrets/services, irreversible external actions, genuine product ambiguity not in `docs/`, or exhausted 3-attempt self-healing.
````

## 2. Optional Scoped Monorepo Template (`apps/<app>/AGENTS.md` — ~20–30 lines)
```markdown
# AGENTS.md — `apps/<app-name>`
Inherits all global rules from [../../AGENTS.md](../../AGENTS.md).
- **Stack**: `<sub-app framework & runtime>`
- **Local Traps**: `<e.g., thin routes in src/app/; server-only boundaries>`
- **Commands**: `<dev / typecheck / lint / test / build>`
```

## 3. Optional 3-Line Harness Pointer (`CLAUDE.md` / `GEMINI.md`)
```markdown
# Project Agent Instructions
Read and strictly follow [AGENTS.md](./AGENTS.md) as the single source of truth for project guardrails, skills, subagents, and commands.
```
