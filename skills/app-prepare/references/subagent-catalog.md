# Curated Subagent Catalog

On-demand roster design reference for `app-prepare`. Pairs with [skill-catalog.md](skill-catalog.md) and `app-architect/references/stack-*.md` to keep subagent teams lean, parallelizable, and low-overhead without starving split-surface or high-risk projects.

## Contents

- [1. Tier 1 — Core Kit Roles (Bundled)](#1-tier-1--core-kit-roles-bundled)
- [2. Tier 2 — Conditional Specialist Roles](#2-tier-2--conditional-specialist-roles)
- [3. Archetype Roster Matrix (Quick Picks)](#3-archetype-roster-matrix-quick-picks)
- [4. Parallelism, Speed & Token-Cost Rules](#4-parallelism-speed--token-cost-rules)
- [5. Authoring, Installer Mechanics & `ROSTER.md` Notes](#5-authoring-installer-mechanics--rostermd-notes)
- [6. Explicit Exclusions & Anti-Patterns](#6-explicit-exclusions--anti-patterns)

## 1. Tier 1 — Core Kit Roles (Bundled)

Seeded automatically from `app-plan/assets/project-kit/subagents/` via `install-project-kit.mjs --roles=<names> --harness=<active-harness>`. Idle roles add only minimal roster metadata and cost **0 execution tokens** until dispatched.

| Role | Mode | Trigger Predicate | Default Skill Domain | Write Scope | Purpose & Boundary |
| --- | --- | --- | --- | --- | --- |
| `implementer` | `read-write` | Default for `full` / `feature` apps *(optional for tiny inline CLI/libs)* | `app-verification`, task-matched stack skills *(brief-scoped)* | Explicit task `Files` only (single-owner seams excluded unless assigned) | Vertical-slice RED->GREEN implementation. Dispatch multiple concurrent instances on disjoint slices instead of inventing per-feature roles. |
| `reviewer` | `read-only` | Default for `full` / `feature` apps *(optional only for tiny low-risk CLI/libs)* | `app-review`, diff-matched standards; add `security-audit-skill` when no `security-auditor` exists | Empty (`read-only`) | Independent two-stage diff review (spec compliance + boundaries, UI, security, migrations, caching) on risky tasks and Milestone Exit. |
| `debugger` | `read-write` | Default for `full` / `feature` apps *(optional for tiny CLI/libs)* | `app-debugging`, task-matched runtime/test skill | Failing module + regression test `Files` only | Isolates noisy logs, bisects, and 3-strike RED->GREEN fixes so stack traces never bloat coordinator context. |
| `ui-designer` | `read-write` | Any UI app (`has_ui: true`, non-tiny) | `ui-prototype-craft`, `project-design-system`, matching installed design skill *(2–5 brief-scoped)* | Disjoint `docs/design/prototype/screens/.../SCR-XX.js` *(no `DESIGN.md`/`tokens.css`/`data.js`/`components.js`)* | Dispatched **only** for `>=4` screens or multi-surface apps after shared files lock. Keep `1–3` screens inline in the lead session. |
| `e2e-qa` | `read-write` | Any UI app (`has_ui: true`: web or mobile) or dedicated black-box E2E suite *(skip for tiny headless CLI/API)* | `app-verification`, `playwright-cli` (web exploration) or `maestro-mobile-testing` (mobile), `web-design-guidelines`, `project-design-system` | `tests/e2e/**`, `.maestro/**`, screenshots/artifacts only *(never app source)* | Runs committed CI E2E (`@playwright/test` + `@axe-core/playwright` / `.maestro/*.yaml`), visual parity captures vs prototype PNGs, open controls, a11y, and NFR checks. |

**Empty / minimal roster rule (`--roles=`):** valid for tiny single-milestone low-risk CLI, script, or library projects with no UI, DB, network, auth, billing, or PII. For `full` / `feature` apps, keep Core 4 (Core 3 if headless without E2E suite). If a user explicitly waives a triggered role, record it as `waived by user` with the tradeoff in `ROSTER.md` notes — never drop silently.

## 2. Tier 2 — Conditional Specialist Roles

Author in `.agents/subagents/<role>.md` **ONLY** when the observable trigger predicate fires and the role creates either **(a) a distinct skill/runtime boundary**, **(b) parallel disjoint ownership**, or **(c) independent specialist review**. Keep active custom roles lean (typically **0–3** per project).

| Role | Mode | Trigger Predicate (`stack-*.md` aligned) | Scoped Manifest Skills (pass task subset) | Default Disjoint Write Boundary | Do NOT Add When |
| --- | --- | --- | --- | --- | --- |
| `frontend-engineer` | `read-write` | Separate web frontend + standalone API (`apps/web` + `apps/api`), OR large disjoint UI/design-system/motion wave | `project-design-system`, `frontend-design`, `web-design-guidelines`, `emilkowalski/skills` (web), `shadcn/ui`, web framework skills (`vercel-labs/agent-skills`, `antfu/skills` `vite`/Vue/Nuxt, `sveltejs/ai-tools`, `angular/skills`), `vitest` | `apps/web/**` or `src/components/**`, `src/styles/**`, UI routes & component tests *(no DB/migrations/API servers)* | Single-app fullstack (Next.js, TanStack Start, SvelteKit, Nuxt) where vertical slices share actions/schemas — keep on `implementer`. |
| `backend-engineer` | `read-write` | Separate API/worker/edge service OR distinct backend runtime (`Hono`, `Fastify`, `NestJS`, `FastAPI`, `Django`, `Laravel`, `Go`, `Workers`), with or without separate web/mobile client | Backend/runtime skills (`honojs/skills`, `Kadajett/agent-nestjs-skills`, `cloudflare/skills`), data/integration skills (`supabase/agent-skills`, `neondatabase/agent-skills`, `firebase/agent-skills`, `better-auth/skills`, `stripe/ai`, `veritrans/midtrans-agent-skills`, `xendit/xendit-ai`, `inngest/inngest-skills`), `vitest` | `apps/api/**` or `server/**`, service/repo/webhook modules & API tests *(owns migrations unless `data-engineer` exists)* | Simple colocated CRUD in a single fullstack app — keep on `implementer`. |
| `mobile-engineer` | `read-write` | Mobile app surface (`React Native + Expo`, `Flutter/Dart`, `Android Kotlin/Compose`, `SwiftUI`), especially alongside a web or backend surface | `project-design-system`, `frontend-design` (adapt to mobile tokens), `animate-expo` (RN), `expo/skills`, `callstackincubator/agent-skills`, `vercel-react-native-skills` *(opt-in `margelo/react-native-skills`)* OR `flutter/agent-plugins` + `dart-lang/skills` OR `android/skills` OR `SwiftUI-Agent-Skill` | `apps/mobile/**` or `ios/`/`android/`/`lib/` & mobile unit tests *(no backend/DB migrations)* | Mobile-only tiny single-surface MVP where `implementer` already carries only mobile skills with no conflict. |
| `data-engineer` | `read-write` | Complex DB/schema/RLS/migration track: multi-tenant RLS policies, expand-and-contract backfills, `pgvector`/Qdrant indexing, or device-local SQLite upgrade matrices | `supabase/agent-skills`, `neondatabase/agent-skills`, `firebase/agent-skills`, ORM/DB standards | `db/**`, `supabase/migrations/**`, `prisma/**`, `drizzle/**`, seed/backfill scripts & migration integration tests *(single migration owner)* | Simple tables/migrations edited occasionally inside one feature slice — keep single-owner inside `backend-engineer` or `implementer`. |
| `security-auditor` | `read-only` | High-risk app: `auth`, `multi-tenant`, `billing/payments`, `PII`, `public API`, `uploads`, or `AI tools/MCP` | `cloudflare/security-audit-skill`; cherry-pick `trailofbits/skills` only for deep crypto/CodeQL/smart-contract audits | Empty (`read-only`) — runs **in parallel** with `reviewer` on risky waves & Milestone Exit | Low-risk static sites, internal tools, or small CLI apps without sensitive boundaries — `reviewer` suffices. |
| `ai-engineer` | `read-write` | Substantial AI/LLM/RAG/agent workflow/MCP server track requiring structured outputs, tool authz, cost caps, and golden CI evals | `vercel/ai` (`ai-sdk`), `anthropics/skills` (`mcp-builder`), Langfuse/Mastra/LangGraph/Pydantic AI skills when verified | `src/ai/**` / `apps/ai/**` / `mcp/**`, prompts, tool schemas, golden eval datasets & eval tests | Single trivial LLM wrapper call — keep on `backend-engineer` or `implementer`. |
| `platform-ops` | `read-write` | Non-trivial infra/release topology: containers, background workers/queues, Turborepo caching, managed mobile releases (EAS), or multi-env observability pipelines | `railwayapp/railway-skills`, `expo/skills` (EAS only), `inngest/inngest-skills`, `getsentry/skills`, `vercel/turborepo` | `.github/workflows/**`, `infra/**`, `Dockerfile*`, `eas.json`, `turbo.json`, worker configs *(flag paid/write perms)* | Single-target default deploys (Vercel/Pages/small CLI) where Wave 0 handles CI inline. |
| `codebase-explorer` | `read-only` | Large brownfield repo or `>=3`-app monorepo where heavy file/dependency mapping would bloat coordinator context | Repo standards & search only *(no write/exec skills)* | Empty (`read-only`) | Greenfield or small/medium repos where targeted parallel reads finish in 1 turn. |

## 3. Archetype Roster Matrix (Quick Picks)

| Project Archetype | Recommended Roster | Role Count | High-Value Parallel Waves |
| --- | --- | --- | --- |
| Tiny CLI / script / library (`no UI, low risk`) | `--roles=` (inline) or `implementer`, `reviewer` | `0–2` | None (inline is faster and cheaper) |
| Headless API / worker (`low–mod risk`) | `implementer`, `reviewer`, `debugger` *(+ `security-auditor` if high-risk)* | `3–4` | `implementer` × 2 on disjoint routes; `reviewer` \|\| `security-auditor` |
| Single-app fullstack web (`Next.js / TanStack / SvelteKit / Nuxt`, low–mod risk) | Core 5 (`implementer`, `reviewer`, `debugger`, `ui-designer`, `e2e-qa`) | `5` | `ui-designer` × N *(only `>=4` screens)*; `implementer` × 2 on disjoint slices; `e2e-qa` \|\| `reviewer` at Exit |
| Single-app fullstack web (`high risk`: auth, multi-tenant, billing, PII) | Core 4 + `security-auditor` *(+ `data-engineer` only for complex RLS/backfills; + `frontend-engineer` only for heavy disjoint UI/motion wave)* | `5` *(up to 7)* | `implementer` × 2 (disjoint features); `reviewer` \|\| `security-auditor` \|\| `e2e-qa` at Exit snapshot |
| Split Web SPA + Standalone API (`Vite/Astro` + `Hono/NestJS/FastAPI/Go`) | Core 4 + `frontend-engineer` + `backend-engineer` *(+ `security-auditor` if high-risk)* | `6–7` | After Wave 0 shared contracts: `frontend-engineer` \|\| `backend-engineer`; `reviewer` \|\| `security-auditor` |
| Mobile (`Expo/Flutter/Native`) + Standalone Backend (`Hono/Supabase/Midtrans`) | Core 4 + `mobile-engineer` + `backend-engineer` *(+ `security-auditor` if high-risk)* | `6–7` | After Wave 0 shared contracts: `mobile-engineer` \|\| `backend-engineer`; `reviewer` \|\| `security-auditor` |
| Multi-surface Monorepo (`web + mobile + API + shared packages`) | Core 4 + active surface specialists (`frontend-engineer`, `mobile-engineer`, `backend-engineer`) *(+ `security-auditor` / `codebase-explorer` as needed)* | `7–8` max | Lock `packages/contracts` + migrations first; fan out surface specialists in worktrees |
| AI / RAG / MCP-heavy Product | Base archetype above + `ai-engineer` + `security-auditor` | `+1–2` | `ai-engineer` (tools + evals) \|\| UI/API surface after schema lock |

**Footprint guardrail:** typical web/mobile apps land at **4–6 active roles** (up to **7–8** for multi-surface high-risk monorepos). Above **8 roles**, merge overlapping scopes before emitting adapters.

## 4. Parallelism, Speed & Token-Cost Rules

- **Split by boundary, NOT by micro-step:**
  - *Fast & token-efficient:* `frontend-engineer` (`apps/web/`) \|\| `backend-engineer` (`apps/api/`) after contracts lock; `implementer` × 2 on disjoint features (`features/billing/` \|\| `features/reports/`); `reviewer` \|\| `security-auditor` (both `read-only`) on committed diffs; `e2e-qa` running against a committed snapshot while `reviewer` reads `MILESTONE_BASE_SHA..HEAD`.
  - *Slow & wasteful (avoid):* serial handoff chains (`data-engineer` -> `backend-engineer` -> `frontend-engineer` -> `unit-tester` -> `e2e-qa`) on one small feature — multiplies cold-start context reloads and latency.
- **Same-role fan-out:** reuse `implementer` across multiple parallel worktrees when disjoint vertical slices share the same runtime and skill set.
- **Single-owner files (never edited concurrently):** root `package.json` / lockfiles / workspace configs, shared contracts (`packages/contracts/**`), DB migrations & generated DB types, route registries, shared env templates (`.env.example`), shared test fixtures, root `DESIGN.md`, `AGENTS.md`, `docs/{SPEC,ARCHITECTURE,FLOWS}.md`, `.agents/skills-manifest.json`, and `.agents/subagents/ROSTER.md`.
- **Skill scoping = primary token win:** every subagent loads **only** the `2–5` task-matched skills passed in its brief `Skills:` field (never the entire manifest), plus cited spec/standard sections only.
- **Stay inline when cheaper:** `quick` track, Wave 0, single tasks, coupled edits, `1–3` screen prototypes (`ui-designer` runs only at `>=4` screens/multi-surface), and interactive user gates always stay inline in the coordinator.

## 5. Authoring, Installer Mechanics & `ROSTER.md` Notes

- **Exact ordering:**
  1. Reuse existing definitions in `.agents/subagents/`. **Preserve** user-authored role files and custom harness adapters; flag conflicts instead of overwriting.
  2. Keep kit role templates (`implementer`, `reviewer`, `debugger`, `e2e-qa`) reusable and generic — pass project-specific manifest skills per dispatch via the brief `Skills:` field instead of hardcoding all manifest skills into kit files.
  3. Author **custom specialist** files in `.agents/subagents/<role>.md` **BEFORE** calling `install-project-kit.mjs` (otherwise unknown role names fail with missing template error). Required fields:
     - Frontmatter: `name` (exact kebab-case filename stem), `description`, `mode: read-only|read-write`.
     - Body: phase, dispatch trigger, responsibilities, disjoint allowed write paths (or empty for `read-only`), scoped manifest skill domain, compact return contract (`status | commit SHA | files | command/exit summary | findings`).
  4. Run `node <app-plan-dir>/scripts/install-project-kit.mjs --roles=<all-active-roles> --harness=<active-harness>` (may combine with `--skills=<kit-skills>` in one call; `<app-plan-dir>` is the installed `app-plan` skill directory). This seeds missing kit roles, updates the managed `<!-- app-skills roster -->` table in `ROSTER.md`, emits harness adapters (see `_shared-harness-adapters.md`), and prunes stale **unmodified** managed adapters for deselected roles without deleting `.agents/subagents/*.md`.
- **Required `ROSTER.md` notes block (outside `<!-- app-skills roster -->`):**
  ```markdown
  ## Notes
  - **Scope & harness:** <archetype, active harness, manifest inputs_fingerprint>
  - **Active skill slices:** <role: 2-5 manifest skills per role>
  - **Skipped / waived roles:** <role: reason (e.g., vertical slices on implementer; low risk; waived by user + tradeoff)>
  - **Single-owner paths:** <lockfiles, migrations, contracts, fixtures, configs>
  - **Parallel-safe pairs:** <e.g., frontend-engineer || backend-engineer; reviewer || security-auditor>
  - **Platform / tool constraints:** <e.g., Windows host -> Android emulator only, iOS unverified>
  ```
- **Re-sync check:** run `install-project-kit.mjs --roles=<all-active-roles> --harness=<active-harness> --check` after editing roles if verifying adapter sync; confirm no overlapping write boundaries and zero duplicate responsibilities.

## 6. Explicit Exclusions & Anti-Patterns

- **Never add `test-writer` / `unit-qa`:** breaks RED->GREEN TDD feedback loop; the writer owning the behavior writes its unit/integration tests.
- **Never add `doc-writer`:** `README.md`, task logs, and inline doc sync stay with the owning task or coordinator.
- **Never add `planner` / `architect` / `brand-designer`:** `app-define`, `app-architect`, `app-design`, and `app-plan` are interactive user-gated coordinator phases (1 question/turn).
- **Never add per-vendor or per-feature micro-agents** (`stripe-agent`, `auth-agent`, `prisma-agent`, `billing-implementer`): couple changes back to `backend-engineer` / `implementer` with the matching integration skills, and protect boundaries with `security-auditor`.
- **Never mix conflicting write owners** on shared migrations, `packages/contracts`, or lockfiles — serialize under one owner before fanning out.
