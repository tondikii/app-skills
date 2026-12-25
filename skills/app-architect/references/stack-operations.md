# Quality checks and operations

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
