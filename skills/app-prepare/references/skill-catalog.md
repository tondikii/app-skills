# Curated Skills Catalog

Read-only offline reference catalog for `app-prepare` (snapshot 2026-12-26) — **not** an instruction to access the network, fetch repos, or install external packages. External repositories are NOT pre-audited or bundled: only when a user provides an already-staged local directory pinned to an exact 40-char commit SHA + verified SPDX license, run static [external-skills-audit.md](../../app-plan/references/external-skills-audit.md) before any copy. See `docs/UPSTREAM_PINS.md` in the `app-skills` repository for deferred tools and pinned npm versions.

## Contents

- [1. Tier 1 — Core Kit Skills (Always Bundled)](#1-tier-1--core-kit-skills-always-bundled)
- [2. Tier 2 — Default High-Impact External Skills](#2-tier-2--default-high-impact-external-skills)
- [3. Tier 3 — Stack-Locked External Skills](#3-tier-3--stack-locked-external-skills)
  - [3.1 Web Surfaces & UI](#31-web-surfaces--ui)
  - [3.2 Mobile Surfaces](#32-mobile-surfaces)
  - [3.3 Backend & Data](#33-backend--data)
  - [3.4 Integrations & AI](#34-integrations--ai)
  - [3.5 Operations, Testing, Monorepo & Deploy](#35-operations-testing-monorepo--deploy)
  - [3.6 Security Escalation, Desktop/CLI & Meta](#36-security-escalation-desktopcli--meta)
- [4. Conflict & Exclusion Rules](#4-conflict--exclusion-rules)
- [5. Curation Footprint & Cherry-Pick Hygiene](#5-curation-footprint--cherry-pick-hygiene)
- [6. Inspection, Pinning & Security Notes](#6-inspection-pinning--security-notes)

## 1. Tier 1 — Core Kit Skills (Always Bundled)

Install via `install-project-kit.mjs --skills=<names> --harness=<active-harness>`. Zero external audit required.

| Skill | Trigger Predicate | Phases | Boundary |
| --- | --- | --- | --- |
| `app-debugging` | Always | `execute` | Reproduce-first RED/GREEN root-cause debugging and 3-strike stop |
| `app-review` | Always | `review` | Diff-scoped spec, architecture boundary, UI, and security review |
| `app-verification` | Always | `execute`, `review` | Fresh command/exit-code and screenshot evidence before completion claims |
| `project-design-system` | `has_ui: true` | `design`, `execute`, `review` | Root `DESIGN.md` tokens, locked UI controls, states, prototype parity |
| `ui-prototype-craft` | `has_ui: true` | `design`, `review` | Anti-slop visual composition, full motion choreography, `window.PROTO.ui` kit, Core PNG self-review (composes with `project-design-system` and optional externals) |

## 2. Tier 2 — Default High-Impact External Skills

Evaluate every row against project predicates. Each matching row MUST be added to `skills[]` (after audit, or reused via equivalent project/harness skill) OR recorded in `gaps[]` with reason (`deferred-audit`, `user-waived`, `audit-failed`, `unavailable`) and fallback.

| Repo (`github.com/<repo>`) | Sub-skill(s) | Trigger Predicate | Phases | Trust / Status | Conflict Group | Role & Boundary |
| --- | --- | --- | --- | --- | --- | --- |
| `microsoft/playwright-cli` | `playwright-cli` | Web UI / fullstack web (`has_ui: true`, web surface) | `design`, `execute`, `review` | Official (Microsoft) — audit commit at install | `browser-automation` | Token-efficient browser/prototype exploration, snapshots, screenshots, traces. Committed CI E2E stays `@playwright/test` + `@axe-core/playwright`. |
| `vercel-labs/agent-skills` | `web-design-guidelines` | Web UI / fullstack web (`has_ui: true`, web surface) | `design`, `execute`, `review` | Official (Vercel) — audit commit at install | *(composable)* | Framework-agnostic web UX, accessibility, focus, forms, and layout audit rules for `app-design` critique and implementation. Deduplicate when adding React/Next sub-skills in Tier 3. |
| `anthropics/skills` | `frontend-design` | Any UI app (`has_ui: true`) | `design`, `execute` | Official (Anthropic) — audit commit at install | `ui-direction` | Primary active layout craft, anti-slop direction, and HTML prototype authoring while `impeccable` is deferred. Composes with `project-design-system` tokens. |
| `nextlevelbuilder/ui-ux-pro-max-skill` | *(list repo first)* | UI app (`has_ui: true`) with NO locked brand / design system yet (web, mobile, or desktop) | `design` | **Community** — review bundled scripts carefully | `brand-discovery` | Early palette, typography pairing, visual style, and density discovery before locking `DESIGN.md`. Hand off layout/prototype authoring to `frontend-design` once tokens are chosen. |
| `pbakaus/impeccable` | `impeccable` | Any UI app (`has_ui: true`) | `design`, `review` | **deferred-audit** (see `UPSTREAM_PINS.md`) | `ui-critique` | Visual critique, audit, and polish. Record in `gaps[]` with `reason: "deferred-audit"` unless static skill files pass audit at pinned 40-char SHA + user approval. Never run its CLI install hook. |
| `emilkowalski/skills` | `animate`, `review-animations` (web); `animate-expo` (Expo/RN); optional `emil-design-eng` | Any UI app (`has_ui: true`) | `design`, `execute`, `review` | Well-known author — audit commit & license at install | *(composable)* | Motion tokens, easing curves, micro-interactions, and animation critique (`motion-and-anti-slop.md` reduced-motion/duration caps override). Composes cleanly with `project-design-system` and `frontend-design`. |
| `tovimx/maestro-mobile-testing-skill` | `maestro-mobile-testing` | Mobile app using Maestro E2E | `execute`, `review` | **Community (small repo)** — extra line-by-line review | `mobile-e2e` | Maestro YAML authoring pitfalls, GraalJS rules, selectors, CI flows. Committed flows stay `.maestro/*.yaml`. |
| `cloudflare/security-audit-skill` | *(list repo first)* | High-risk app: auth, multi-tenant, billing/payments, PII, public API, uploads, or AI tools/MCP | `plan`, `review` | Official (Cloudflare) — audit commit at install | `security-review` *(layered)* | Multi-phase recon, vulnerability hunting, validation, AI/LLM/MCP threat checks, and PR diff audits. Complements `app-review`. |

## 3. Tier 3 — Stack-Locked External Skills

Select a row ONLY when its layer is locked in `docs/ARCHITECTURE.md` or detected in repo manifests (`package.json`, `components.json`, `app.json`, `pubspec.yaml`, etc.). Mirrors `app-architect/references/` stack layers.

### 3.1 Web Surfaces & UI

Aligns with [stack-surfaces.md](../../app-architect/references/stack-surfaces.md).

| Locked Layer | Repo / Source | Sub-skill(s) / Notes | Trust / Verify |
| --- | --- | --- | --- |
| Next.js (App Router) | `vercel-labs/agent-skills` + `vercel/next.js` | `vercel-react-best-practices`, `vercel-composition-patterns` (plus `web-design-guidelines` from Tier 2); from `vercel/next.js`: `next-dev-loop`, plus `next-cache-components-adoption` / `next-cache-components-optimizer` ONLY when `cacheComponents` or PPR is enabled. | Official. Match pinned Next.js version (16.3+ also ships built-in docs). `next-dev-loop` may reference `agent-browser` — check `browser-automation` conflict group. |
| React + Vite (SPA / dashboard) | `vercel-labs/agent-skills` + `antfu/skills` | `vercel-react-best-practices`, `vercel-composition-patterns` (plus `web-design-guidelines` from Tier 2; ignore Next-only rules); `antfu/skills`: `vite` only. | Official / reputable maintainer. Cherry-pick sub-skills only. |
| Vue / Nuxt | `antfu/skills` + `nuxt/ui` | Cherry-pick Vue/Nuxt/Vite sub-skills from `antfu/skills`; add `nuxt/ui` (`nuxt-ui`) if Nuxt UI is locked. | Official / reputable maintainer. Skip opinionated PR/workflow sub-skills. |
| Svelte / SvelteKit | `sveltejs/ai-tools` | Svelte 5 runes and SvelteKit conventions. | Official. Match framework major version. |
| Angular | `angular/skills` | Modern Angular patterns and accessibility. | Official. Match framework major version. |
| TanStack Start / Query | `@tanstack/intent` CLI | Version-matched skills shipped with installed TanStack packages. | Official. Pin CLI version; never run unpinned `latest` tags; inspect output before manifest registration. |
| Tailwind CSS + shadcn/ui | `shadcn/ui` | Reads project `components.json` and Tailwind setup. | Official. Check Radix vs Base UI base library; `DESIGN.md` overrides default theme values. |
| Astro, Zustand, Tremor / Recharts | *(unverified gap)* | No verified skill yet. Record in `gaps[]` by default; user may locate an official publisher manually if needed. | Verify publisher + audit; else record in `gaps[]`. |

### 3.2 Mobile Surfaces

Aligns with [stack-surfaces.md](../../app-architect/references/stack-surfaces.md).

| Locked Layer | Repo / Source | Sub-skill(s) / Notes | Trust / Verify |
| --- | --- | --- | --- |
| React Native + Expo | `expo/skills` + `callstackincubator/agent-skills` + `vercel-labs/agent-skills` | `expo/skills`: cherry-pick router, native UI, data fetching, EAS (flag paid EAS features); `callstackincubator/agent-skills`: RN perf, upgrades, device testing; `vercel-labs/agent-skills`: `vercel-react-native-skills`. | Official / core RN ecosystem. Match Expo SDK version. |
| High-Perf RN (Nitro / Skia / worklets) | `margelo/react-native-skills` | Opt-in extra ONLY when Nitro modules, worklets, or Skia are locked. | Check overlap with Callstack and Vercel RN rules (`rn-guidance`). |
| Flutter / Dart | `flutter/agent-plugins` + `dart-lang/skills` | Widget/integration testing, previews, effective Dart rules. | Official. Match Flutter and Dart SDK versions. |
| Android Native (Kotlin / Compose) | `android/skills` | Jetpack Compose, Kotlin, modern Android architecture. | Official. |
| iOS / SwiftUI | `twostraws/SwiftUI-Agent-Skill` | Modern SwiftUI patterns and Apple platform guidance. | Well-known community author — verify commit and license. |
| NativeWind | *(unverified gap)* | No verified skill yet. Search official publisher only if locked. | Record in `gaps[]` if none verified. |

### 3.3 Backend & Data

Aligns with [stack-data.md](../../app-architect/references/stack-data.md).

| Locked Layer | Repo / Source | Sub-skill(s) / Notes | Trust / Verify |
| --- | --- | --- | --- |
| NestJS | `Kadajett/agent-nestjs-skills` | Architecture, DI, error handling, NestJS security rules. | **Community** — review source carefully. Pair with `cloudflare/security-audit-skill` on high-risk APIs. |
| Hono | `honojs/skills` | `hono`, `hono-jsx`, `hono-void` (repo moved from `yusukebe/hono-skill`). | Official. Match target runtime. |
| Supabase (Postgres / Auth / Storage) | `supabase/agent-skills` | Postgres, RLS policies, Auth, Storage patterns. | Official. Verify RLS per actor; no privileged keys in client. |
| Neon Postgres | `neondatabase/agent-skills` | Serverless Postgres pooling and branching. | Official. |
| Firebase | `firebase/agent-skills` | Firebase SDKs, security rules, and data access. | Official. |
| Cloudflare Workers / D1 / Pages | `cloudflare/skills` | Bindings, runtime limits, Workers/D1 patterns. | Official. |
| Convex, Prisma, Redis / Upstash | *(unverified gap)* | No verified skill yet. Record in `gaps[]` by default; user may locate an official publisher manually if needed. | Require official publisher + audit; else record in `gaps[]`. |
| Fastify, tRPC, FastAPI, Django, Laravel, Go (Fiber/Echo), Drizzle, SQLite/Turso, S3 storage, pgvector/Qdrant, SQLModel/SQLAlchemy | *(unverified gap)* | No verified skill yet. Rely on official docs / repo standards unless an official skill is found and audited. | Record in `gaps[]` when material. |

### 3.4 Integrations & AI

Aligns with [stack-integrations.md](../../app-architect/references/stack-integrations.md).

| Locked Layer | Repo / Source | Sub-skill(s) / Notes | Trust / Verify |
| --- | --- | --- | --- |
| Better Auth | `better-auth/skills` | Self-owned TypeScript auth, adapters, schema generation. | Official. |
| Stripe | `stripe/ai` | Payments, subscriptions, webhooks, idempotency. | Official. Sandbox keys and webhook signature checks only. |
| Midtrans | `veritrans/midtrans-agent-skills` | Snap, Core API, BI-SNAP, QRIS, VA, GoPay/e-wallets. | Official. Confirm merchant readiness; sandbox proof first. |
| Xendit | `xendit/xendit-ai` | Local payments, invoices, payouts, subscriptions. | Official. Dev keys only; verify webhooks. |
| Vercel AI SDK | `vercel/ai` | `ai-sdk` — streaming, tool calling, generative UI. | Official. Match pinned AI SDK major version. |
| MCP Server / Tool Building | `anthropics/skills` | `mcp-builder` — ONLY when the app exposes/builds an MCP server. | Official. Audit transport, credentials, and tool boundaries. |
| Clerk, Resend, Mastra, LangGraph | *(unverified gap)* | No verified skill yet. Record in `gaps[]` by default; user may locate an official publisher manually if needed. | Require official publisher + audit. |
| Lemon Squeezy / Polar, RevenueCat, OIDC/SAML, Pydantic AI | *(unverified gap)* | No verified skill yet. Search official publisher only if locked. | Record in `gaps[]` when material. |

### 3.5 Operations, Testing, Monorepo & Deploy

Aligns with [stack-operations.md](../../app-architect/references/stack-operations.md).

| Locked Layer | Repo / Source | Sub-skill(s) / Notes | Trust / Verify |
| --- | --- | --- | --- |
| Vitest | `antfu/skills` | `vitest` sub-skill only (do not pull unrelated pack skills). | Reputable maintainer. Cherry-pick `vitest` only. |
| Sentry | `getsentry/skills` | Production error tracing, release context, filtering. | Official. Enforce sensitive-field redaction. |
| Inngest | `inngest/inngest-skills` | Durable background functions, retries, step idempotency. | Official. |
| Railway | `railwayapp/railway-skills` | Container deployment workflows (may include MCP references). | Official. Confirm agent permissions before any deploy action. |
| Turborepo | `vercel/turborepo` | Check `--list` for packaged skills; otherwise rely on its machine-readable docs. | Official. Verify task cache correctness. |
| Expo EAS | `expo/skills` | Managed builds, profiles, signing, store submits. | Official. Flag paid EAS features and signing requirements. |
| Trigger.dev, PostHog, Langfuse | *(unverified gap)* | No verified skill yet. Record in `gaps[]` by default; user may locate an official publisher manually if needed. | Require official publisher + audit. |
| Vercel / Cloudflare Pages / Fly.io deploy, Biome/ESLint, uv/Ruff/Pytest | *(unverified gap)* | No verified skill yet. Rely on CI templates and project docs unless an official skill is found and audited. | Record in `gaps[]` when material. |

### 3.6 Security Escalation, Desktop/CLI & Meta

Aligns with [stack-headless.md](../../app-architect/references/stack-headless.md).

| Need | Repo / Source | Notes | Trust / Verify |
| --- | --- | --- | --- |
| Deep security / crypto / CodeQL / smart contracts | `trailofbits/skills` | Escalate beyond `cloudflare/security-audit-skill` for high-stakes audits; cherry-pick specific sub-skills only. | Official (Trail of Bits). Audit commit; never install entire pack. |
| Selective SDLC gap (perf / security / CI) | `addyosmani/agent-skills` | Cherry-pick ONLY non-overlapping specialist sub-skills when an uncovered gap exists. NEVER install the full SDLC workflow pack. | Well-known author — exclude workflow/plan/review commands that conflict with `app-skills`. |
| Authoring new project skills | `anthropics/skills` (`skill-creator`) | Opt-in ONLY when the project explicitly creates custom agent skills. | Official. Not an app-delivery default. |
| Tauri, Electron, Go/Rust CLI | *(unverified gap)* | No verified desktop/CLI skill yet. Rely on official docs and `app-architect` standards. | Record in `gaps[]` if material. |

## 4. Conflict & Exclusion Rules

| Conflict Group | Candidates | Rule |
| --- | --- | --- |
| `workflow-backbone` | `obra/superpowers`, `github/spec-kit`, `garrytan/gstack`, `mattpocock/skills`, full `addyosmani/agent-skills` | **Do not stack** into project manifests alongside `app-skills` (conflicting state, interview, plan, and review loops). If already installed globally in harness, `app-skills` workflow state/gates and kit skills take precedence. `mattpocock/skills` (`grill-me`) may be used standalone outside `app-define`/`app-architect` interviews. |
| `browser-automation` | `microsoft/playwright-cli` *(default)*, `vercel-labs/agent-browser`, `anthropics/skills` (`webapp-testing`) | **Pick one.** Default to `playwright-cli` for web apps. Switch to `agent-browser` only if the user opts into `vercel/next.js` `next-dev-loop` requiring it (record the override in `gaps[]`). |
| `ui-direction` | `anthropics/skills` (`frontend-design`) *(active default)* | Distinct roles across `app-design`: `ui-ux-pro-max-skill` (`brand-discovery` — early palette/typography before `DESIGN.md` is locked), `frontend-design` (`ui-direction` — layout/anti-slop/prototype craft), `pbakaus/impeccable` (`ui-critique` — `deferred-audit`), `emilkowalski/skills` (motion/easing), `web-design-guidelines` (web UX/a11y audit), and `project-design-system` / `shadcn/ui` (tokens/primitives). Never apply two conflicting aesthetic rulebooks to the same screen task. |
| `mobile-e2e` | `tovimx/maestro-mobile-testing-skill` *(default for Maestro)* | Match the E2E tool locked in `docs/ARCHITECTURE.md`; do not mix Detox/Appium/Maestro skills unless multiple runners are locked. |
| `rn-guidance` | `expo/skills`, `callstackincubator/agent-skills`, `vercel-labs/agent-skills` (`vercel-react-native-skills`), `margelo/react-native-skills` | Primary set is Expo + Callstack + Vercel RN. Add `margelo/react-native-skills` only for Nitro/worklets/Skia work to minimize duplicate/contradicting RN rules. |
| `security-review` | `app-review` *(Tier 1)*, `cloudflare/security-audit-skill` *(Tier 2 high-risk)*, `trailofbits/skills` *(Tier 3 escalation)* | Layer by depth — keep `app-review` for every risky diff, add Cloudflare for high-risk apps, cherry-pick Trail of Bits only for crypto/CodeQL/deep audits. |

## 5. Curation Footprint & Cherry-Pick Hygiene

- **Target high signal, low noise:** typical apps land around **3–4 Tier 1 kit skills**, **2–5 Tier 2 defaults**, and **only active Tier 3 stack skills** (commonly **~8–16 focused entries total**). Exceeding ~18 entries signals bloated or overlapping packs — prune redundant sub-skills and deduplicate shared repos (e.g., `vercel-labs/agent-skills`).
- **Never blind-install `--skill '*'`:** if a user manually prepares a multi-skill repo (`antfu/skills`, `expo/skills`, `vercel-labs/agent-skills`, `anthropics/skills`, `trailofbits/skills`, `addyosmani/agent-skills`), cherry-pick only matching sub-skills from the local staging directory.
- **Scope rules in manifest metadata:** when a selected skill contains extra framework rules (e.g., `vercel-labs/agent-skills` on React + Vite), note the exclusion in `triggers`/`benefit` (e.g., "ignore Next-only rules").

## 6. Inspection, Pinning & Security Notes

- **Untrusted until audited:** public skill registries have real supply-chain risk (Snyk ToxicSkills found critical security issues in hundreds of public skills; Trail of Bits showed automated scanners can be bypassed). Read every `SKILL.md` and script before installing.
- **Required gate:** require a user-provided local staging dir pinned to an exact **40-character git commit SHA**, verify the **SPDX license**, run `audit-external-skill.mjs` per [external-skills-audit.md](../../app-plan/references/external-skills-audit.md), and obtain explicit user approval before copying into `.agents/skills/` and publishing `.agents/skills-lock.json`.
- **Optional defense-in-depth:** scan the repo with NVIDIA/SkillSpector if available — a clean scan is NOT a guarantee of safety.
- **Hard bans:** zero remote shell pipes, zero unpinned `latest` tags or unpinned `npx --yes`, and never run `impeccable`'s CLI install hook or any script that touches user-global harness configs or hooks.
- **Privileged & paid surfaces:** flag paid services (Expo EAS), deploy/infra write permissions (Railway), and live payment credentials (Stripe, Midtrans, Xendit — sandbox/dev keys and webhook signature proofs only).
- **Precedence:** `AGENTS.md`, `docs/ARCHITECTURE.md` Code Standards, ADRs, and `DESIGN.md` always override external skills.
