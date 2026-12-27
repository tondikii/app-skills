# Curated Skills Catalog

Offline reference snapshot (2026-12-26) for `app-prepare` — never fetch repos or install packages. External repos require a user-staged dir + static [external-skills-audit.md](../../app-plan/references/external-skills-audit.md) before copying. Deferred tools & npm pins: `docs/UPSTREAM_PINS.md`.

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

| Skill | Trigger | Phases | Boundary |
| --- | --- | --- | --- |
| `app-debugging` | Always | `execute` | Reproduce-first RED/GREEN debugging & 3-strike stop |
| `app-review` | Always | `review` | Diff-scoped spec, boundary, UI & security review |
| `app-verification` | Always | `execute`, `review` | Fresh exit-code + screenshot evidence before completion |
| `project-design-system` | `has_ui: true` | `design`, `execute`, `review` | Root `DESIGN.md` tokens, locked controls, states, parity |
| `ui-prototype-craft` | `has_ui: true` | `design`, `review` | Anti-slop composition, motion, `window.PROTO.ui`, Core PNG self-review |

## 2. Tier 2 — Default High-Impact External Skills

Evaluate every matching row; add to `skills[]` (audited/reused) OR `gaps[]` (`deferred-audit|user-waived|audit-failed|unavailable` + fallback).

> **Note (`manual/optional`):** `nextlevelbuilder/ui-ux-pro-max-skill` and `emilkowalski/skills` are evaluated manually and are **not** auto-added to `gaps[]` by `prepare-project.mjs`.

| Repo (`github.com/<repo>`) | Sub-skill(s) | Trigger | Phases | Trust / Status | Group | Role & Boundary |
| --- | --- | --- | --- | --- | --- | --- |
| `microsoft/playwright-cli` | `playwright-cli` | Web UI (`has_ui: true`) | `design`, `execute`, `review` | Official — audit SHA | `browser-automation` | Token-efficient exploration/snapshots/traces; CI stays `@playwright/test` + `@axe-core/playwright`. |
| `vercel-labs/agent-skills` | `web-design-guidelines` | Web UI (`has_ui: true`) | `design`, `execute`, `review` | Official — audit SHA | *(composable)* | Web UX/a11y/focus/form/layout audit rules; deduplicate with Tier 3 React/Next skills. |
| `anthropics/skills` | `frontend-design` | Any UI (`has_ui: true`) | `design`, `execute` | Official — audit SHA | `ui-direction` | Primary layout craft, anti-slop direction, HTML prototypes while `impeccable` is deferred. |
| `nextlevelbuilder/ui-ux-pro-max-skill` | *(list repo first)* | UI with no locked brand/design system | `design` | Community *(manual/optional)* | `brand-discovery` | Early palette/type/density discovery pre-`DESIGN.md`; hand off authoring to `frontend-design`. |
| `pbakaus/impeccable` | `impeccable` | Any UI (`has_ui: true`) | `design`, `review` | **deferred-audit** (`UPSTREAM_PINS.md`) | `ui-critique` | Critique/polish; log `deferred-audit` unless static files pass SHA audit + approval. Never run CLI hook. |
| `emilkowalski/skills` | `animate`, `review-animations`, `animate-expo`, opt. `emil-design-eng` | Any UI (`has_ui: true`) | `design`, `execute`, `review` | Well-known author *(manual/optional)* | *(composable)* | Motion tokens/easing/critique (`motion-and-anti-slop.md` caps override). |
| `tovimx/maestro-mobile-testing-skill` | `maestro-mobile-testing` | Mobile using Maestro | `execute`, `review` | Community (small) — extra review | `mobile-e2e` | Maestro YAML/GraalJS/selector pitfalls; committed flows stay `.maestro/*.yaml`. |
| `cloudflare/security-audit-skill` | *(list repo first)* | High-risk (auth, multi-tenant, billing, PII, public API, uploads, AI/MCP) | `plan`, `review` | Official — audit SHA | `security-review` *(layered)* | Recon, vuln hunting, AI/MCP checks, PR diff audits alongside `app-review`. |

## 3. Tier 3 — Stack-Locked External Skills

Select ONLY when locked in `docs/ARCHITECTURE.md` or repo manifests. Rows marked `*(gap)*` have no verified skill yet — record in `gaps[]` by default (rely on official docs unless an official publisher skill is located and audited).

### 3.1 Web Surfaces & UI

Aligns with [stack-surfaces.md](../../app-architect/references/stack-surfaces.md).

| Locked Layer | Repo / Source | Sub-skill(s) / Notes | Trust / Verify |
| --- | --- | --- | --- |
| Next.js (App Router) | `vercel-labs/agent-skills` + `vercel/next.js` | `vercel-react-best-practices`, `vercel-composition-patterns`; `next-dev-loop` (+ `next-cache-components-*` ONLY if `cacheComponents`/PPR on). | Official. Match Next version (`next-dev-loop` may touch `browser-automation`). |
| React + Vite (SPA) | `vercel-labs/agent-skills` + `antfu/skills` | `vercel-react-best-practices`, `vercel-composition-patterns` (ignore Next-only); `antfu/skills`: `vite` only. | Official / reputable. Cherry-pick only. |
| Vue / Nuxt | `antfu/skills` + `nuxt/ui` | Vue/Nuxt/Vite sub-skills; `nuxt-ui` if locked. | Official / reputable. Skip workflow sub-skills. |
| Svelte / SvelteKit | `sveltejs/ai-tools` | Svelte 5 runes & SvelteKit. | Official. Match major version. |
| Angular | `angular/skills` | Modern Angular & a11y. | Official. Match major version. |
| TanStack Start / Query | `@tanstack/intent` CLI | Version-matched skills from installed packages. | Official. Pin CLI; inspect before registering. |
| Tailwind CSS + shadcn/ui | `shadcn/ui` | Reads `components.json`; `DESIGN.md` overrides default theme. | Official. Check Radix vs Base UI. |
| Astro, Zustand, Tremor / Recharts | `*(gap)*` | Record in `gaps[]` if material. | Official publisher + audit if found. |

### 3.2 Mobile Surfaces

Aligns with [stack-surfaces.md](../../app-architect/references/stack-surfaces.md).

| Locked Layer | Repo / Source | Sub-skill(s) / Notes | Trust / Verify |
| --- | --- | --- | --- |
| React Native + Expo | `expo/skills` + `callstackincubator/agent-skills` + `vercel-labs/agent-skills` | Expo router/UI/fetch/EAS (flag paid EAS); Callstack perf/upgrades/testing; `vercel-react-native-skills`. | Official / core ecosystem. Match Expo SDK. |
| High-Perf RN (Nitro/Skia/worklets) | `margelo/react-native-skills` | Opt-in extra ONLY for Nitro/worklets/Skia. | Check `rn-guidance` overlap. |
| Flutter / Dart | `flutter/agent-plugins` + `dart-lang/skills` | Testing, previews, effective Dart. | Official. Match SDK versions. |
| Android Native (Kotlin/Compose) | `android/skills` | Compose, Kotlin, architecture. | Official. |
| iOS / SwiftUI | `twostraws/SwiftUI-Agent-Skill` | Modern SwiftUI & Apple guidance. | Community — verify SHA/license. |
| NativeWind | `*(gap)*` | Record in `gaps[]` if locked. | Official publisher + audit if found. |

### 3.3 Backend & Data

Aligns with [stack-data.md](../../app-architect/references/stack-data.md).

| Locked Layer | Repo / Source | Sub-skill(s) / Notes | Trust / Verify |
| --- | --- | --- | --- |
| NestJS | `Kadajett/agent-nestjs-skills` | Architecture, DI, errors, security. | Community — careful review; pair w/ Cloudflare on high-risk. |
| Hono | `honojs/skills` | `hono`, `hono-jsx`, `hono-void` (moved from `yusukebe/hono-skill`). | Official. Match runtime. |
| Supabase | `supabase/agent-skills` | Postgres, RLS, Auth, Storage. | Official. Verify RLS; no privileged client keys. |
| Neon Postgres | `neondatabase/agent-skills` | Serverless pooling & branching. | Official. |
| Firebase | `firebase/agent-skills` | SDKs, security rules, data access. | Official. |
| Cloudflare Workers/D1/Pages | `cloudflare/skills` | Bindings, runtime limits, Workers/D1. | Official. |
| Convex, Prisma, Redis/Upstash, Fastify, tRPC, FastAPI, Django, Laravel, Go, Drizzle, SQLite/Turso, S3, pgvector/Qdrant, SQLModel/SQLAlchemy | `*(gap)*` | Official docs / repo standards unless audited official skill found. | Record in `gaps[]` when material. |

### 3.4 Integrations & AI

Aligns with [stack-integrations.md](../../app-architect/references/stack-integrations.md).

| Locked Layer | Repo / Source | Sub-skill(s) / Notes | Trust / Verify |
| --- | --- | --- | --- |
| Better Auth | `better-auth/skills` | TS auth, adapters, schema gen. | Official. |
| Stripe | `stripe/ai` | Payments, subscriptions, webhooks, idempotency. | Official. Sandbox keys + webhook sigs only. |
| Midtrans | `veritrans/midtrans-agent-skills` | Snap, Core API, BI-SNAP, QRIS, VA, e-wallets. | Official. Sandbox proof first. |
| Xendit | `xendit/xendit-ai` | Local payments, invoices, payouts, subscriptions. | Official. Dev keys + webhook checks. |
| Vercel AI SDK | `vercel/ai` | `ai-sdk` (streaming, tools, gen UI). | Official. Match major version. |
| MCP Server | `anthropics/skills` | `mcp-builder` — ONLY when exposing/building MCP server. | Official. Audit creds/tool boundaries. |
| Clerk, Resend, Mastra, LangGraph, Lemon Squeezy/Polar, RevenueCat, OIDC/SAML, Pydantic AI | `*(gap)*` | Official publisher + audit if found. | Record in `gaps[]` when material. |

### 3.5 Operations, Testing, Monorepo & Deploy

Aligns with [stack-operations.md](../../app-architect/references/stack-operations.md).

| Locked Layer | Repo / Source | Sub-skill(s) / Notes | Trust / Verify |
| --- | --- | --- | --- |
| Vitest | `antfu/skills` | `vitest` sub-skill only. | Reputable. Cherry-pick only. |
| Sentry | `getsentry/skills` | Tracing, releases, filtering. | Official. Enforce redaction. |
| Inngest | `inngest/inngest-skills` | Durable funcs, retries, idempotency. | Official. |
| Railway | `railwayapp/railway-skills` | Container deploys (may ref MCP). | Official. Confirm deploy perms. |
| Turborepo | `vercel/turborepo` | Check `--list` for skills; else docs. | Official. Verify cache keys. |
| Expo EAS | `expo/skills` | Builds, profiles, signing, submits. | Official. Flag paid EAS & signing. |
| Trigger.dev, PostHog, Langfuse, Vercel/CF Pages/Fly deploy, Biome/ESLint, uv/Ruff/Pytest | `*(gap)*` | Rely on CI templates & docs unless audited official skill found. | Record in `gaps[]` when material. |

### 3.6 Security Escalation, Desktop/CLI & Meta

Aligns with [stack-headless.md](../../app-architect/references/stack-headless.md).

| Need | Repo / Source | Notes | Trust / Verify |
| --- | --- | --- | --- |
| Deep security / crypto / CodeQL / contracts | `trailofbits/skills` | Beyond Cloudflare for high-stakes audits; cherry-pick only. | Official. Never whole pack. |
| Selective SDLC gap (perf/security/CI) | `addyosmani/agent-skills` | Non-overlapping sub-skills ONLY — never full workflow pack. | Exclude conflicting plan/review commands. |
| Authoring project skills | `anthropics/skills` (`skill-creator`) | Opt-in ONLY when creating custom skills. | Official. |
| Tauri, Electron, Go/Rust CLI | `*(gap)*` | Rely on official docs & `app-architect` standards. | Record in `gaps[]` if material. |

## 4. Conflict & Exclusion Rules

| Group | Candidates | Rule |
| --- | --- | --- |
| `workflow-backbone` | `obra/superpowers`, `github/spec-kit`, `garrytan/gstack`, `mattpocock/skills`, full `addyosmani/agent-skills` | Never stack alongside `app-skills`; if globally installed, `app-skills` state/gates take precedence (`grill-me` ok standalone). |
| `browser-automation` | `microsoft/playwright-cli` *(default)*, `vercel-labs/agent-browser`, `anthropics/skills` (`webapp-testing`) | **Pick one.** Switch to `agent-browser` only for `next-dev-loop` (log in `gaps[]`). |
| `ui-direction` | `anthropics/skills` (`frontend-design`) | Distinct roles: `ui-ux-pro-max-skill` (`brand-discovery`), `frontend-design` (`ui-direction`), `impeccable` (`deferred-audit`), `emilkowalski/skills` (motion), `web-design-guidelines` (UX/a11y), `project-design-system`/`shadcn/ui` (tokens/primitives). Never apply two conflicting aesthetic rulebooks to one screen. |
| `mobile-e2e` | `tovimx/maestro-mobile-testing-skill` | Match locked runner; do not mix Detox/Appium/Maestro skills. |
| `rn-guidance` | `expo/skills`, `callstackincubator/agent-skills`, `vercel-react-native-skills`, `margelo/react-native-skills` | Add `margelo` only for Nitro/worklets/Skia. |
| `security-review` | `app-review`, `cloudflare/security-audit-skill`, `trailofbits/skills` | Layer by depth: `app-review` always; Cloudflare high-risk; Trail of Bits deep crypto/CodeQL. |

## 5. Curation Footprint & Cherry-Pick Hygiene

- Typical apps: **3–5 Tier 1 kit skills** (3 headless; 5 with `project-design-system` + `ui-prototype-craft` for UI), **2–5 Tier 2 defaults**, and active **Tier 3** skills (**~8–16 total**). Above ~18, prune duplicates.
- Never blind-install `--skill '*'`; cherry-pick matching sub-skills only and note framework exclusions (e.g., "ignore Next-only rules") in manifest `triggers`/`benefit`.

## 6. Inspection, Pinning & Security Notes

Static audit procedure, 40-char SHA/SPDX gate, hard bans, and `.agents/skills-lock.json` live in [external-skills-audit.md](../../app-plan/references/external-skills-audit.md). Catalog-specific reminders:

- **Supply-chain reality:** public registries carry real risk (Snyk ToxicSkills / Trail of Bits findings); optional NVIDIA/SkillSpector scans help but never guarantee safety.
- **Paid / privileged surfaces:** flag paid services (Expo EAS), deploy write perms (Railway), and live payment creds (Stripe, Midtrans, Xendit — sandbox/dev keys + webhook proofs only).
- **Precedence:** `AGENTS.md`, `docs/ARCHITECTURE.md`, Code Standards, ADRs, and `DESIGN.md` override external skills.
