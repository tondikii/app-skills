# Curated Core Default Skills & Exhaustive Discovery Catalog

> Reference guide for `app-curate-skills`. Use this catalog to guarantee every universal discipline, conditional platform default, and stack-specific library receives maximum skill coverage with zero irrelevant noise.

---

## 1. Tier 1A — Universal Core Defaults (Recommended for Every Application)

| Skill | Engineering Leverage | Preferred Source / Install |
| :--- | :--- | :--- |
| **`context7`** | Fetches live, version-specific official docs via CLI (`ctx7`) or MCP—eliminates stale API hallucinations; also powers `ctx7 skills search/generate` | `https://github.com/upstash/context7` — `npx ctx7@latest setup` (CLI + Skills mode preferred for low token overhead) |
| **`systematic-debugging`** | Evidence-based root-cause investigation before modifying code—prevents blind fix loops | `obra/superpowers` or tailored `.agents/skills/systematic-debugging/` |
| **`verification-before-completion`** | Enforces running fresh typecheck, lint, tests, build, and runtime checks and inspecting real output before claiming done | `obra/superpowers` or tailored using exact `ARCHITECTURE.md` commands |
| **`test-driven-development`** | Behavior-focused unit & integration testing, isolated test fixtures, red-green-refactor discipline | `obra/superpowers` / `affaan-m/ecc` or tailored to stack runner |
| **`code-review-and-dry-audit`** | Concrete review rubric catching duplicated components/utilities, Rule-of-Two violations, broken import boundaries, raw native controls, and silent error handling | Inspired by `affaan-m/ecc` — tailored to `ARCHITECTURE.md` + `DESIGN.md` |
| **`build-error-recovery`** | Methodical typecheck/lint/compiler error resolution—strictly forbids `// @ts-ignore`, `any`, or disabling lint rules to make builds pass | Inspired by `affaan-m/ecc` — tailored to project toolchain |
| **`security-and-secrets-hygiene`** | Boundary schema validation, parameterized queries, resource-level authz, output encoding, XSS/CSRF/IPC safety, zero leaked secrets | Inspired by `affaan-m/ecc` security review |
| **`performance-and-bundle-hygiene`** | Prevents async waterfalls, N+1 queries, unnecessary re-renders, unvirtualized large lists, memory leaks, and bloated bundles | Framework-specific (`vercel-react-best-practices`, `vercel-react-native-skills`, etc.) or tailored |

---

## 2. Tier 1B — Conditional Core Defaults (Auto-Included When App Profile Matches)

| Condition | Skill | Leverage & Preferred Source |
| :--- | :--- | :--- |
| **Web / PWA / Hybrid WebView (`has_ui: true`)** | **`playwright-cli`** | Token-efficient browser automation for E2E journeys, clicking open Select/DatePicker/Dialog controls, auditing console/network errors, and capturing screenshots.<br>Install: `npm install -g @playwright/cli@latest` then `playwright-cli install --skills=agents` (`https://github.com/microsoft/playwright-cli`) |
| **Mobile App (RN/Expo / Flutter / Native)** | **`mobile-e2e-qa`** | Simulator/emulator E2E verification (Maestro / Detox / Flutter `integration_test`) + native gestures, safe-area & list performance (`vercel-react-native-skills` for RN/Expo) |
| **Any App with Visual UI (`has_ui: true`)** | **`ui-component-craft-and-a11y`** + **`project-design-system`** | WCAG AA accessibility, responsive & dark-mode elevation, composition patterns (`web-design-guidelines`, `vercel-composition-patterns` for React/Web), and `DESIGN.md` Complex Controls Contract (banning raw `<select>`/`<input type="date">`) |
| **FigCraft Used (`has_figcraft: true`)** | **`project-figcraft-parity`** | Bridges `docs/design/design-manifest.json`, `docs/design/exports/*.png`, `figcraft-cli info --json`, and live `playwright-cli` visual parity diffing |
| **Remote or Local Database Used** | **`database-migration-safety`** + **`project-data-and-mocks`** | Forward-only migrations, local SQLite WAL/upgrade safety, N+1 prevention, transactions, deterministic seeds, Milestone 1 mock → Milestone 2 real repository swap |
| **Backend API (`has_backend: true`)** | **`backend-api-patterns`** | Error envelopes, pagination/sorting allowlists, auth middleware, idempotency, rate limiting, structured logging, clean `routes → services → repositories` boundaries |
| **Monorepo / Polyglot Repo** | **`monorepo-workspace-hygiene`** | Workspace dependency boundaries (`apps/* → packages/*`), Turborepo/pnpm caching, OpenAPI/Proto contract codegen sync |

---

## 3. Tier 2 — Discovery & Live-Docs Generation Commands

Run targeted searches for **every active library, framework, ORM, UI primitive kit, state library, and external integration** in `docs/ARCHITECTURE.md`:

```bash
# 1. Search & install from Open Agent Skills Registry (skills.sh)
npx skills find <framework-or-library>
npx skills add <owner/repo> --skill <skill-name>

# 2. Search & install from Context7 Skills Registry
npx ctx7 skills search <library>
npx ctx7 skills install <owner/repo> <skill-name>

# 3. Generate a version-accurate skill directly from live docs when no registry skill exists
npx ctx7 skills generate
# Or query live version docs to author a focused .agents/skills/<lib>-idioms/SKILL.md:
npx ctx7@latest library <library-name> "<idioms, breaking changes, best practices>"
```

### High-Trust Official & Community Sources (Always Audit Before Activating)
- **Web / React / Next.js / React Native**: `vercel-labs/agent-skills`, `vercel-labs/skills`
- **Browser E2E & Visual QA**: `microsoft/playwright-cli`
- **Live Documentation & Skill Generation**: `upstash/context7`
- **Disciplined Agentic Engineering & Multi-Skill Patterns**: `affaan-m/ecc`, `obra/superpowers`, `mattpocock/skills`
- **Official Vendor Skill Repositories**: `anthropics/skills`, plus official repos for Supabase, Drizzle, Prisma, Expo, Stripe, Better Auth, Cloudflare, Tailwind, FastAPI, Flutter, Tauri, etc.

---

## 4. Relevance & Scale Filter (Powerful Breadth Without Noise)

- **MAXIMIZE RELEVANT COVERAGE**: Aim to give every active layer, library, integration, UI primitive, and specialist role (design, FE/mobile, BE, DB, QA, visual QA, reviewer, security, debugger) its own crisp, dedicated skill. Having 12–30+ well-scoped skills is ideal under progressive disclosure.
- **ZERO IRRELEVANT BLOAT**: Exclude skills for unused technologies (e.g., Kubernetes/Docker for a local-only static SPA, React skills for Flutter, Postgres skills for a stateless CLI tool).
- **ONE RESPONSIBILITY PER SKILL**: Prefer two crisp 120-line skills (`drizzle-sqlite-migrations` + `expo-router-conventions`) over one bloated 900-line mega-skill so subagents load only what their current task requires.
