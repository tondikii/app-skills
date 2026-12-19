# Root `AGENTS.md`, Scoped Monorepo & Harness Pointer Templates

> Used by `app-agents-md`. Keep root `AGENTS.md` crisp (~100–200 lines): an authoritative **Index + Hard Guardrails + Commands** command center—never a bloated copy of `docs/`.

---

## 1. Template: Root `AGENTS.md`

````markdown
# AGENTS.md — <Project Name>

> **Summary**: <1-sentence description of what this app does.>
> **Archetype**: `<app_archetype>` | **Repo**: `<Single Repo | Monorepo>` (`has_ui: <bool>`, `has_backend: <bool>`, `has_figcraft: <bool>`)
> **Stack**: <Concise locked stack & package manager from docs/ARCHITECTURE.md>

---

## 1. Source-of-Truth Documentation Map (Read Before Acting)

Never guess requirements, schemas, flows, or visual tokens—consult the exact SSOT file:

| Need | Authoritative File |
| :--- | :--- |
| Product vision, users, V1 scope & non-goals | `docs/PRD.md` |
| Functional requirements (`FR-*`), business rules (`BR-*`), edge cases (`NFR-*`) | `docs/SPEC.md` |
| System topology, DB ERD, API/repository contracts, folder tree, standards | `docs/ARCHITECTURE.md` |
| Screen inventory (`SCR-*`), per-screen contents, user journeys (`FLW-*`), states | `docs/FLOWS.md` |
| Semantic tokens, layout archetypes, `CMP-*` reuse matrix, complex controls *(if UI)* | `docs/DESIGN.md` |
| Visual artboards, screen PNGs & FigCraft manifest *(only if `has_figcraft: true`)* | `docs/design/design-manifest.json` & `docs/design/exports/` |
| Active milestone roadmap, parallel waves, atomic tasks & user test scripts | `docs/tasks/INDEX.md` |
| Curated skills registry & specialist subagent roster | `.agents/skills-manifest.json` & `.agents/subagents/ROSTER.md` |

---

## 2. Non-Negotiable Engineering Guardrails

1. **Canonical Structure & Import Boundaries**: Follow the exact directory tree and unidirectional import rules in `docs/ARCHITECTURE.md` §§6–7. Zero cross-feature internal imports; zero circular dependencies; keep `components/ui/` domain-agnostic *(keep HTTP `req`/`res` out of backend services; in monorepos, `apps/* → packages/*` only)*.
2. **DRY — Inspect & Reuse Before Write**: Inspect shared layers (`components/ui/`, `components/shared/`, `hooks/`, `schemas/`, `lib/`, `packages/*`) before authoring anything new. Enforce the **Rule of Two** and derive static types from single-source validation schemas *(or generated OpenAPI/Proto contracts)*.
3. **Proper Interactive UI Controls** *(omit if `has_ui: false`)*: Build strictly with the locked accessible primitives in `components/ui/*` (`Select`, `Combobox`, `DatePicker`, `Dialog`, `Drawer`, `Table`, `Toast`). **Strictly forbidden**: raw browser `<select>`, raw `<input type="date">`, `alert()`/`confirm()`, or non-portaled clipped dropdowns. *(If `has_figcraft: true`, inspect `docs/design/exports/<SCR>.png` before coding UI and verify visual parity after.)*
4. **Cross-Cutting Conventions**: Follow `docs/ARCHITECTURE.md` §8.3 (IDs: `<format>`, timestamps: UTC ISO-8601 in storage, money: `<minor units/Decimal>`, typed errors, zero silent `catch {}`, structured logging—zero stray `console.log`/`print`).
5. **Mock-to-Real Repository Seam** *(omit if stateless)*: Feature code calls repository interfaces only—never hardcode mock data arrays inside UI components.
6. **Live Docs Over Guessing**: Query `context7` (`ctx7`) whenever using unfamiliar or version-sensitive library APIs—never guess deprecated signatures.
7. **Zero Shortcut Hacks**: Never silence failures with `// @ts-ignore`, unchecked `any`, skipped tests, or disabled lint rules. Fix root causes cleanly.
8. **Security & Git Hygiene**: Never commit secrets or `.env` files; keep atomic task-scoped commits; never run destructive git/DB commands (`reset --hard`, `DROP TABLE`, `push --force`) without explicit user approval.

---

## 3. Curated Project Skills (`.agents/skills/`)

Load skills progressively by domain (full trigger & audit metadata in `.agents/skills-manifest.json`):

- **Universal / Core**: `context7`, `project-conventions`, `systematic-debugging`, `verification-before-completion`, `test-driven-development`, `code-review-and-dry-audit`, `build-error-recovery`, `security-and-secrets-hygiene`
- **UI & Design** *(if UI)*: `project-design-system`, `<framework/a11y skills>`, `project-figcraft-parity` *(if FigCraft)*
- **Data, Backend & Integrations** *(if applicable)*: `project-data-and-mocks`, `database-migration-safety`, `<stack/ORM/API/integration skills>`
- **Testing & QA**: `playwright-cli` *(if Web)* / `<mobile E2E skill>` *(if Mobile)*, `<runner skills>`

---

## 4. Specialist Subagents & Delegation Protocol (`.agents/subagents/`)

Full prompts, ownership globs, and cross-platform invocation rules live in `.agents/subagents/ROSTER.md` and `.agents/subagents/<role>.md`.

| Subagent | Mode | Owned Scope | Parallel Rule |
| :--- | :--- | :--- | :--- |
| `foundation-tooling-engineer` | `writer` | Root configs, `config/`, `schemas/`, `lib/` | Wave 0 |
| `design-system-engineer` *(if UI)* | `writer` | `styles/`, `components/ui/`, `components/shared/` | Wave 1 |
| `<feature / backend / db engineers>` | `writer` | `<disjoint paths from ROSTER.md>` | Parallel on disjoint paths |
| `unit-integration-tester` / `e2e-qa-engineer` | `writer` | `tests/**` | QA Wave |
| `code-reviewer` / `security-reviewer` / `visual-qa-auditor` | `read-only` | Blocking audit (`0 CRITICAL / 0 HIGH`) | Parallel Gate |
| `build-error-resolver` / `systematic-debugger` | `writer` (scoped) | Self-healing recovery on build/test failures | On-demand |

**Delegation Rule**: Never dispatch two `writer` subagents in parallel on overlapping files. Route `CRITICAL`/`HIGH` audit findings back to the owning `writer` and re-verify.

---

## 5. Commands & Verification Gates

Run these exact commands (verified against `docs/ARCHITECTURE.md` §11.2) before claiming any task or milestone done:

```bash
# Dev / Local Services
<dev command>

# Mandatory Quality Gates (all must pass with 0 errors)
<typecheck command>
<lint command>
<format:check command>
<unit test command>
<integration test command>
<e2e command>
<production build command>
```

---

## 6. Milestone Execution, Doc Sync & Escalation Rules

- **Continuous Milestone Execution**: Use `app-execute-milestone` to run the active milestone in `docs/tasks/INDEX.md` continuously wave-by-wave until every task and the Automated Milestone Exit Gate pass. Stop at the milestone boundary and deliver the **Manual User Test Script** + fresh verification evidence.
- **Back-Sync Discipline**: Whenever user feedback or implementation changes requirements, flows, or design decisions, update the owning `docs/*.md` SSOT file immediately to prevent drift.
- **When to Stop & Ask the User**: Pause mid-milestone ONLY for missing external secrets/credentials, irreversible external/production actions, or genuine product ambiguity not answerable from `docs/`. Resolve ordinary build/type/lint/test failures autonomously via `build-error-resolver` / `systematic-debugger`.
````

---

## 2. Optional Scoped Monorepo Template (`apps/<app>/AGENTS.md`)

Generate ONLY in multi-stack / polyglot monorepos (keep ~20–35 lines, zero duplication of root rules):

```markdown
# AGENTS.md — `apps/<app-name>`

Inherits all global rules from root [../../AGENTS.md](../../AGENTS.md).

- **Stack**: `<exact sub-app framework & runtime>`
- **Local Boundaries & Traps**: `<e.g., keep src/app/ strictly thin routes; never import server-only modules in client components>`
- **Local Commands**: `<sub-app dev / typecheck / lint / test / build commands>`
```

---

## 3. Optional Harness Pointer Template (`CLAUDE.md` / `GEMINI.md`)

Create ONLY if requested for tools expecting a harness-specific root filename—never duplicate rules:

```markdown
# Project Agent Instructions

Read and strictly follow [AGENTS.md](./AGENTS.md) as the single authoritative source of project guidelines, guardrails, skills, subagents, and verification commands.
```
