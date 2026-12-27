# Curated Subagent Catalog

On-demand roster reference for `app-prepare`. Pairs with [skill-catalog.md](skill-catalog.md) and `app-architect/references/stack-*.md` to keep subagent teams lean and parallelizable.

## 1. Tier 1 — Core Kit Roles (Bundled)

Seeded from `app-plan/assets/project-kit/subagents/` via `install-project-kit.mjs --roles=<names> --harness=<active>`. Idle roles cost **0 execution tokens** until dispatched.

| Role | Mode | Trigger | Default Skills | Write Scope | Purpose |
| --- | --- | --- | --- | --- | --- |
| `implementer` | `read-write` | `full`/`feature` *(opt. tiny CLI)* | `app-verification`, task stack skills | Task `Files` only | Vertical-slice RED->GREEN. Fan out instances on disjoint slices. |
| `reviewer` | `read-only` | `full`/`feature` *(opt. tiny CLI)* | `app-review` (+ `security-audit-skill` if no `security-auditor`) | Empty | Two-stage diff review on risky tasks & Milestone Exit. |
| `debugger` | `read-write` | `full`/`feature` *(opt. tiny CLI)* | `app-debugging`, runtime/test skill | Failing module + regression test | Isolates logs, bisects, 3-strike RED->GREEN fixes. |
| `ui-designer` | `read-write` | `has_ui: true` (non-tiny) | `ui-prototype-craft`, `project-design-system`, design skill | Disjoint `screens/.../SCR-XX.js` | Dispatched **only** for `>=4` screens or multi-surface after shared lock; `1–3` stay inline. |
| `e2e-qa` | `read-write` | `has_ui: true` or E2E suite | `app-verification`, `playwright-cli`/`maestro-mobile-testing`, `web-design-guidelines`, `project-design-system` | `tests/e2e/**`, `.maestro/**`, artifacts | Committed CI E2E, visual parity, a11y, NFR checks. |

**Minimal roster (`--roles=`):** valid for tiny single-milestone low-risk CLI/script/lib (no UI/DB/network/auth/billing/PII). Otherwise keep **Core 5** for UI (**Core 3** headless without E2E suite). Log user waivers + tradeoffs in `ROSTER.md` — never drop silently.

## 2. Tier 2 — Conditional Specialist Roles

Author in `.agents/subagents/<role>.md` **ONLY** when the predicate earns a distinct skill/runtime boundary, parallel disjoint ownership, or independent specialist review (target **0–3** custom roles).

| Role | Mode | Trigger (`stack-*.md`) | Scoped Manifest Skills | Write Boundary | Skip When |
| --- | --- | --- | --- | --- | --- |
| `frontend-engineer` | `read-write` | Split `apps/web` + `apps/api`, or heavy disjoint UI/motion wave | `project-design-system`, `frontend-design`, `web-design-guidelines`, `emilkowalski/skills` (web), `shadcn/ui`, web framework skills, `vitest` | `apps/web/**` or `src/{components,styles}/**` *(no DB/API)* | Single-app fullstack (use `implementer`). |
| `backend-engineer` | `read-write` | Separate API/worker/edge service or distinct runtime | Runtime/data/integration skills (`hono`, `nestjs`, `cloudflare`, `supabase`, `neon`, `firebase`, `better-auth`, payments, `inngest`), `vitest` | `apps/api/**` or `server/**` *(owns migrations unless `data-engineer`)* | Colocated CRUD in fullstack app. |
| `mobile-engineer` | `read-write` | Mobile surface (`Expo`/`Flutter`/`Kotlin`/`SwiftUI`), esp. w/ web/API | `project-design-system`, `frontend-design`, `animate-expo`, mobile framework skills | `apps/mobile/**`, `ios/`/`android/`/`lib/` | Tiny single-surface mobile MVP on `implementer`. |
| `data-engineer` | `read-write` | Complex RLS, expand/contract backfills, vector indexing, local SQLite upgrades | `supabase`, `neon`, `firebase`, ORM/DB standards | `db/**`, migrations, `prisma/**`, `drizzle/**`, seeds *(single owner)* | Occasional simple migrations. |
| `security-auditor` | `read-only` | High-risk: `auth`, `multi-tenant`, `billing`, `PII`, `public API`, `uploads`, `AI/MCP` | `cloudflare/security-audit-skill` (+ cherry-picked `trailofbits` if crypto/CodeQL) | Empty *(parallel w/ `reviewer`)* | Low-risk static/internal/tiny CLI. |
| `ai-engineer` | `read-write` | Substantial AI/LLM/RAG/MCP track w/ tool authz, cost caps, golden evals | `vercel/ai`, `mcp-builder`, verified AI skills | `src/ai/**` / `apps/ai/**` / `mcp/**`, evals | Single trivial LLM wrapper call. |
| `platform-ops` | `read-write` | Containers, queues, Turborepo, EAS, multi-env observability | `railway`, `expo/skills` (EAS), `inngest`, `sentry`, `turborepo` | `.github/workflows/**`, `infra/**`, `Dockerfile*`, `eas.json`, `turbo.json` | Single-target default deploys. |
| `codebase-explorer` | `read-only` | Large brownfield or `>=3`-app monorepo | Repo standards & search only | Empty | Greenfield / small-medium repos. |

## 3. Archetype Roster Matrix

| Archetype | Roster | Count | High-Value Parallel Waves |
| --- | --- | --- | --- |
| Tiny CLI / script / lib (no UI, low risk) | `--roles=` or `implementer`, `reviewer` | `0–2` | None (inline) |
| Headless API / worker (low–mod risk) | Core 3 (`implementer`, `reviewer`, `debugger`) *(+ `security-auditor` if high-risk)* | `3–4` | `implementer` × 2; `reviewer` \|\| `security-auditor` |
| Single-app fullstack web (low–mod risk) | Core 5 (`implementer`, `reviewer`, `debugger`, `ui-designer`, `e2e-qa`) | `5` | `ui-designer` × N (`>=4` screens); `implementer` × 2; `e2e-qa` \|\| `reviewer` |
| Single-app fullstack web (high risk) | Core 5 + `security-auditor` *(+ `data-engineer` / `frontend-engineer` only if triggered)* | `6` *(up to 8)* | `implementer` × 2; `reviewer` \|\| `security-auditor` \|\| `e2e-qa` |
| Split Web SPA + Standalone API | Core 5 + `frontend-engineer` + `backend-engineer` *(+ `security-auditor` if high-risk)* | `7–8` | After contracts lock: `frontend` \|\| `backend`; `reviewer` \|\| `security-auditor` |
| Mobile + Standalone Backend | Core 5 + `mobile-engineer` + `backend-engineer` *(+ `security-auditor` if high-risk)* | `7–8` | After contracts lock: `mobile` \|\| `backend`; `reviewer` \|\| `security-auditor` |
| Multi-surface Monorepo | Core 5 + active surface specialists *(+ `security-auditor`/`codebase-explorer`, merge if >8)* | `8` max | Lock `packages/contracts` + migrations; fan out specialists in worktrees |
| AI / RAG / MCP Product | Base + `ai-engineer` + `security-auditor` | `+1–2` | `ai-engineer` \|\| UI/API after schema lock |

Target **4–6 roles** typically (**7–8** multi-surface high-risk); merge overlapping scopes above **8**.

## 4. Parallelism & Token Rules

Full dispatch, single-owner paths, and worktree rules live in [delegation-and-parallel.md](../../app-execute/references/delegation-and-parallel.md). Key roster principles:
- Split by **boundary** (`frontend || backend`, `implementer × 2`, `reviewer || security-auditor`, `e2e-qa || reviewer`), never serial micro-step chains.
- Pass **2–5 task-matched skills** per brief `Skills:` field (never the whole manifest).
- Keep `quick`, Wave 0, single/coupled tasks, `1–3` screen prototypes, and user gates inline.

## 5. Authoring & `ROSTER.md` Notes

Authoring & installer ordering live in [design-subagents.md](design-subagents.md). Required `ROSTER.md` block outside `<!-- app-skills roster -->`:

```markdown
## Notes
- **Scope & harness:** <archetype, active harness, manifest inputs_fingerprint>
- **Active skill slices:** <role: 2-5 manifest skills per role>
- **Skipped / waived roles:** <role: reason>
- **Single-owner paths:** <lockfiles, migrations, contracts, fixtures, configs>
- **Parallel-safe pairs:** <e.g., frontend-engineer || backend-engineer; reviewer || security-auditor>
- **Platform / tool constraints:** <e.g., Windows host -> Android emulator only>
```

Re-sync check: `install-project-kit.mjs --roles=<all-active> --harness=<active> --check`.

## 6. Anti-Patterns (Never Add)

- **`test-writer` / `unit-qa`:** breaks RED->GREEN loop; owner writes unit/integration tests.
- **`doc-writer`:** docs/logs stay with owning task or coordinator.
- **`planner` / `architect` / `brand-designer`:** interactive user-gated coordinator phases (**1–4 independent items/turn** per `_shared-interaction-protocol.md`).
- **Per-vendor/feature micro-agents** (`stripe-agent`, `prisma-agent`, `billing-implementer`): attach skills to `backend-engineer`/`implementer`, guard with `security-auditor`.
- **Overlapping write owners** on shared migrations, contracts, or lockfiles.
