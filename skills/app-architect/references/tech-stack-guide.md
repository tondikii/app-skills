# Tech Stack Guide

## Select the baseline

1. **Extract constraints.** Read PRD/SPEC and record requirement IDs, deployment and distribution targets, team skills, budget, and existing commitments. Classify each constraint as required, preferred, or unknown. Carry unresolved assumptions with the evidence needed to resolve them. Where a choice depends on scale, define a workload and threshold from the spec or record a proposed assumption for approval.
2. **Draw the smallest end-to-end topology.** Identify the end-user surface, the source of truth for each data class, the trust boundaries, and where work must outlive a request or process. Record the existing manifests, locks, release pipeline, tests, and data contracts for brownfield work. Put the current stack on the shortlist and price any migration, including data transfer, compatibility and cutover.
3. **Shortlist complete combinations.** Start with the matching recipe and use the catalog for substitutions. Compare the simplest feasible combination with one credible alternative for each costly fork. Compare runtime + host + driver + auth or the full device + release-tool chain together. Give each added layer a requirement, including indirect dependencies brought in by the framework.
4. **Filter, then rank.** Reject a combination that fails a required constraint and record the reason. Mark unknown hard requirements pending with a proof, stage, and expected result. Rank viable options in the project's priority order using evidence such as target support, testability, delivery effort, ongoing operations and total cost, recovery and migration, and the team's ability to maintain it. Choose the simpler option when evidence and fit are otherwise comparable. If every option fails, bring the conflicting constraint and tradeoff to the interview.
5. **Propose the choice.** Show the recommended combination, its relevant alternative, decisive evidence, known downside, and any pending proof. Resolve decision-critical unknowns that can be checked before approval. If proof needs the scaffold, state the conditional assumption at the existing approval gate, schedule the earliest check, and hold dependent work if it disproves the choice.

| Decision | Evidence to collect before choosing |
| --- | --- |
| Surface and rendering | Indexable routes, offline entry, install/store requirements, browser/device/OS matrix, native integrations, accessible components. Compare static output, client rendering, and server rendering per route or surface. |
| API and topology | Who calls it, release cadence of clients, trust boundary, independent deployment and scaling needs. Use an in-process module for colocated server work, a stable protocol for independently released clients, and a separate deployment when an actual runtime or operational constraint requires it. Design mobile and public API compatibility across version skew. |
| Data and identity | Device-local vs shared authority, query shapes and integrity constraints, tenant/access model, retention, residency, backup and restore targets, provider export. Add accounts for an identity or access requirement. Treat offline sync as its own design with lifecycle and conflict tests. |
| Execution and release | Runtime APIs, DB driver and pooling, native module support, job limits, streaming, secrets, migrations, signing, preview isolation, deployment and rollback. Check the combination on the actual host/device class. |
| Cost and ownership | Estimate baseline and peak usage for storage, requests, compute, egress, builds, third-party calls, and recovery. Record the costly dimension and its expected workload. Choose the owner for provider alerts, upgrades, incidents and data export. |

**Example decision.** An inventory app requires on-device writes in airplane mode and data preservation across upgrades. An Expo + local SQLite candidate is viable if a release build runs on supported devices, a prior DB fixture upgrades without data loss, and writes survive process restart. An API-only candidate fails offline writes. If team sharing enters scope, compare local-first sync and a server-authoritative design against the same offline requirement. Specify conflict and retry behavior before selecting a provider.

## Catalog by layer

### Web, mobile, and UI

| Candidate | Use when | Verify |
| --- | --- | --- |
| Next.js App Router | SaaS, commerce, or fullstack React requiring server rendering or colocated server entry points. | Rendering mode, runtime dependencies, and deployed smoke test. |
| React + Vite | SPA or internal dashboard where browser rendering is sufficient. | Hosting fallback, API origin and auth, and deep links. |
| Astro | Landing pages, blogs, and docs with static content and selected interactive islands. | Dynamic routes, adapter if needed, and deployed output. |
| TanStack Start | Fullstack React with typed routing and server functions. | Server function behavior and deployment adapter for the target. |
| SvelteKit / Nuxt | An existing Svelte or Vue team or codebase needs a web app with route-level rendering choices. | Server/client module boundaries, deployment adapter, auth flow, and required UI libraries. |
| React Native + Expo | iOS and Android with a TypeScript team, optionally sharing contracts or logic with web/backend. | Native modules, permissions, release builds, and browser parity if using Expo Web. |
| Flutter | Mobile-first products with custom rendering, animation, or existing Dart expertise. | Plugin coverage, device performance, and release builds. |
| Tailwind CSS + shadcn/ui | Web UI with local components and token-driven styling. | Required primitives, keyboard behavior, and component update ownership. |
| NativeWind | Class-based styling in Expo or React Native. | Supported styles, bundler setup, and rendering on target devices. |
| Tremor / Recharts | Business dashboards or chart-heavy features. | Accessibility, chart interactions, and representative dataset size. |
| React Hook Form / TanStack Query / Zustand | React forms with validation, client-owned remote data, or shared ephemeral UI state, respectively. Start with platform and framework primitives for flows they already cover. | One schema per input contract, one owner per query cache, SSR hydration where used, and state reset on account changes. |

### Backend, data, and database access

| Candidate | Use when | Verify |
| --- | --- | --- |
| Next.js Route Handlers / Server Actions | Colocated server functions in a Next.js app. Use HTTP handlers for external consumers and webhooks. Evaluate actions for UI writes. | Runtime restrictions, auth boundaries, and deployment behavior. |
| Hono / Fastify | Hono for lightweight HTTP APIs across supported edge or server runtimes. Fastify for a standalone Node.js API. | Runtime, drivers, middleware, and HTTP contract. |
| tRPC | Coordinated TypeScript clients and server benefit from shared contracts. | Package boundaries, version skew, and external consumers. |
| FastAPI | Python services for data processing, ML, or AI. | Validation, worker topology, and long-running task policy. |
| Django / Laravel | A team benefits from framework-owned auth, migrations, and data-backed product workflows in Python or PHP. | Existing skills, HTTP/worker split, ORM and migration workflow, and release environment. |
| Go (Fiber / Echo) | Standalone services where Go fits latency, resources, or binary distribution. | Middleware, database drivers, and workload benchmarks. |
| PostgreSQL (Supabase / Neon) | Relational constraints and multi-user writes. Compare bundled DB/Auth/Storage with Postgres-centric hosting and branching. | Pooling, extensions, tenancy, and migration access. |
| Convex | Realtime collaboration, chat, or live data backed by managed reactive storage. | Auth, reconnect, conflict semantics, and data export. |
| SQLite (device, Turso, or Cloudflare D1) | Device-local durability or a small hosted SQLite workload. | Device upgrade/backup locally. Limits, concurrency, and latency when hosted. |
| S3-compatible object storage / provider storage | Media or document bodies need durable independent storage. Keep searchable metadata and ownership with the source of truth. | Signed access, tenant scope, upload limits, lifecycle cleanup, egress, and restore. |
| Redis (e.g. Upstash) | A cache, limiter, session store, or queue needs a separate service. | TTL, loss tolerance, tenant scope, and regional latency. |
| pgvector / Qdrant | Semantic search or RAG needs embedding retrieval. Compare relational colocation with a dedicated service. | Index/filter semantics, retrieval quality, and update costs. |
| Drizzle ORM / Prisma | Drizzle for SQL-oriented TypeScript queries. Prisma for a declarative schema and generated client. | Runtime, driver, migrations, and generated deployment artifacts. |
| SQLModel / SQLAlchemy | Python data access with Pydantic-aligned declarations or direct ORM/SQL control. | Session lifecycle, schema boundaries, migrations, and driver choice. |

### Identity, billing, and email

| Candidate | Use when | Verify |
| --- | --- | --- |
| Better Auth | A TypeScript team wants to store auth data in its own database. | Adapter, session flows, and schema generation. |
| Clerk | Managed sign-in and organization or team lifecycle are needed. | Membership/role mapping and resource authorization. |
| Supabase Auth | Existing Supabase data needs identity integrated with row-level policies. | Token handling, policies for each actor, and privileged access. |
| Stripe / Lemon Squeezy / Polar | Global payments or subscriptions. Compare direct processing with merchant-of-record offerings. | Business eligibility, tax/refund responsibilities, and sandbox webhooks. |
| Midtrans / Xendit | Local methods such as QRIS, virtual accounts, or e-wallets serve supported markets. | Account eligibility, required payment channels, and settlement. |
| RevenueCat | The product needs app-store purchases or entitlements. | Applicable store rules, sandbox purchases, and restore. |
| Resend + React Email | Transactional delivery and code-owned templates. | Sender verification, rendering, and retries. |
| Existing identity provider via OIDC / SAML | Enterprise SSO or an existing organization account policy is required. | Callback and logout flows, tenant/role mapping, and onboarding/offboarding. |

### AI capabilities

| Candidate | Use when | Verify |
| --- | --- | --- |
| Provider SDK / Vercel AI SDK | Use a direct SDK for simple model calls or evaluate the AI SDK for TypeScript streaming, tools, or generative UI. | Provider/model, output validation, host streaming, redacted traces, budget, and timeout behavior. |
| Mastra | TypeScript AI workflows need orchestration, memory, or retrieval. | Workflow persistence, provider, and runtime. |
| LangGraph | Stateful workflows need explicit orchestration and recovery. | Checkpoint/resume, approvals where required, and workflow tests. |
| Pydantic AI | Python AI features require typed input and validated structured output. | Model/schema support and invalid-output handling. |
| MCP | The product needs a standard interface to tools or external data. | Transport, credentials, tool access, and error handling. |

### Quality checks and operations

| Candidate | Use when | Verify |
| --- | --- | --- |
| TypeScript strict + Zod | The project needs static checking and runtime validation of payloads or config. | Typecheck plus schema tests on malformed input. |
| Biome or ESLint + Prettier | Use Biome when its rules cover project checks. Use ESLint and Prettier when framework, boundary, or accessibility checks need their plugins. | A deliberate violation fails the chosen CI command. |
| uv + Ruff + Pytest | Python needs reproducible installs, lint/format, and tests. | Frozen install, lint rules, and test fixtures. |
| Vitest | JS/TS unit and integration suites. | Test runtimes and real service setup as applicable. |
| Playwright / Maestro | Web browser or mobile E2E respectively. | CI browser/device setup, isolation, and failure artifacts. |
| Sentry | Production errors need searchable traces and release context. | Alerts, source maps where applicable, and sensitive-field filtering. |
| PostHog | Analytics, session replay, or flags serve a requirement. | Event schema, consent, replay masking, and rollout. |
| Langfuse | LLM features need traces, evaluations, latency, or token-cost tracking. | Redaction, retention, and evaluation datasets. |
| pnpm workspaces / Turborepo | Use workspaces when JS/TS deliverables need coordinated packages. Add a task runner when builds need dependency-aware execution or caching. | Workspace graph, task ordering, and cache correctness. |
| Trigger.dev / Inngest | Durable jobs, schedules, or AI runs exceed the request lifecycle. | Retry, idempotency, timeouts, and recovery. |
| Vercel | Web hosting with previews and a supported runtime. | Adapter, limits, env scope, and preview-to-prod behavior. |
| Cloudflare Workers / Pages | Edge APIs or static sites with compatible runtimes. | Drivers, runtime APIs, integration bindings, and deployed preview. |
| Railway / Fly.io | A containerized API, worker, or service needs a long-lived process. | Health checks, volumes, scaling, backups, and recovery. |
| Expo EAS | Expo needs managed builds, releases, or compatible updates. | Signing, profiles, store release, and update/runtime compatibility. |

### Desktop and CLI

| Candidate | Use when | Verify |
| --- | --- | --- |
| Tauri / Electron | Desktop needs packaged distribution. Compare native integration, renderer consistency, team skills, and package size. | Typed bridge, permissions, installation/signing, and supported OSes. |
| Go / Rust binary or existing scripting runtime | CLI users need a portable artifact or already have an acceptable runtime. | Install, invocation, flags/exit status, and upgrade on target environments. |

## Starting recipes by product

Treat each row as a shortlist. Select only layers tied to requirements and compare viable alternatives against the project constraints.

| Product shape | Starting combination | Add when required |
| --- | --- | --- |
| B2B SaaS, CRM, portal | Next.js App Router + Tailwind/shadcn + PostgreSQL (Supabase or Neon) + Drizzle. Consider Actions for colocated forms or tRPC for shared TS clients. | Clerk or Better Auth, Stripe or Midtrans, Resend/React Email, Trigger.dev, Sentry or PostHog, Vercel. |
| Consumer web + iOS/Android | Next.js web + Expo mobile, Tailwind/NativeWind. Evaluate Expo Web before committing to a second web app. | pnpm/Turborepo for shared contracts, Hono or tRPC + Supabase/Drizzle for shared data, RevenueCat for purchases, Maestro and EAS for mobile, Vercel for web. |
| Mobile-first, custom or performance-sensitive | Compare Flutter, Expo, or native development against device and interaction budgets. Reuse or choose a backend independently if shared data is needed. | Redis/Upstash for measured needs, Midtrans/Xendit for eligible local payments or RevenueCat for store purchases, Railway/Fly.io for containers, Maestro and Sentry to verify and monitor critical journeys. |
| AI-native, copilot, or RAG | TS: Next.js + Vercel AI SDK, Mastra for orchestration, PostgreSQL/pgvector for retrieval. Python: web client + FastAPI, Pydantic AI or LangGraph, uv/Ruff/Pytest, Qdrant if a dedicated vector store is needed. | Trigger.dev for durable work, Langfuse for traces and eval, MCP for external tools. |
| Realtime chat or collaboration | Next.js or React/Vite + Tailwind/shadcn. Compare Convex when reactive persistence covers the feature. | Clerk and Vercel if they fit. Verify access, reconnect, and concurrent writes with independent clients. |
| Internal tools and analytics | React/Vite + Tailwind/shadcn, Tremor or Recharts for charts. Reuse the existing API or compare Hono/Drizzle with FastAPI/SQLModel on PostgreSQL. | Better Auth if needed, Vercel for a web surface, Railway for a server service. |
| Landing, blog, and docs | Static HTML or Astro on an approved static host. | Tailwind for shared styling and PostHog for defined events. Verify static output, indexable routes, and any interactive island. |
| Micro-SaaS or edge API | Next.js or React/Vite for UI, Hono for separate edge API, Drizzle with D1 or Turso. Consider Workers/Pages for compatible components. | Better Auth if the adapter supports the runtime, Polar or Lemon Squeezy for applicable billing. Smoke-test the driver and callbacks on the target. |
| Device-only offline app | Expo or Flutter + local SQLite behind the mock-to-real repository seam. | Sync and accounts require a cross-device or shared-data requirement. Verify airplane-mode reads/writes and on-device upgrades from an older DB. |
| Desktop utility | Tauri or Electron + packaged renderer. Consider native OS tooling if the product targets one OS or needs platform-specific integration. | Local files or SQLite for durable state, typed IPC, signed installers and updates. Verify the installed build on each supported OS. |
| CLI, API, or worker | Reuse the repo runtime. For greenfield, compare a script, a distributable binary, a small HTTP service, or a durable job runner against how the feature is invoked. | Versioned contracts, structured output, persistence and retry controls for externally triggered work. |

## Record and verify

- In `docs/ARCHITECTURE.md`, record each active layer, its requirement or constraint, chosen version or compatibility range, and its verification status. Verify features and limits against official docs for the selected version and target. Use `Verified` with evidence, or `Pending` with a linked check. Mark unused layers with the reason for omission when that explains the topology.
- Record costly forks in an ADR with the shortlist, eliminated options, winning tradeoff, downstream implications and revisit condition. Include migration and recovery implications where applicable.
- Give each compatibility check an environment, prerequisites, exact command or reproducible procedure, expected result, and execution stage. Include a frozen install plus the earliest representative build, deployed preview, emulator, installer or headless smoke test that can prove the constraint. Checks needed to build the baseline belong in Wave 0. Give feature-dependent checks a named task before shipping the dependent capability.
- For every selected framework, runtime, and stateful integration, choose the matching rules, local commands, and CI checks from the [Code Standard Guide](code-standard-guide.md). Complete the baseline when every active layer is traced and each unresolved assumption has an explicit proof or decision.
