# Backend, data, and database access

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
