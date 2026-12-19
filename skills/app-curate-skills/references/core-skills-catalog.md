# Core Default Skills & Registry Discovery Catalog

> Reference catalog for `app-curate-skills`. Include only skills matching active layers in `docs/ARCHITECTURE.md` and `docs/DESIGN.md`.

## 1. Tier 1 — Proven Core Defaults

### Universal (Keep Ultra-Lean)
| Skill | Leverage | Preferred Source |
| :--- | :--- | :--- |
| **`context7`** | Live, version-specific library docs via CLI (`ctx7`) or MCP—prevents stale API hallucinations (`on-demand`) | `upstash/context7` (`npx ctx7@latest setup` — CLI/Skills mode preferred) |
| **`systematic-debugging`** | Concise evidence-first root-cause playbook loaded **only on failure** (`on-demand`) | **Local 15–25 line micro-skill** *(avoid 100+ line essay skills)* |

*(Fold **verification-before-completion** directly into root `AGENTS.md` as 4 bullets—fresh command, check exit code/output, zero claims without evidence, zero hack suppressions—instead of installing a verbose ~140-line external essay skill!)*

### Conditional (Include ONLY When App Profile Matches — Default `on-demand`)
| Condition | Skill | Leverage & Source |
| :--- | :--- | :--- |
| **Web / PWA / Hybrid UI** | **`playwright-cli`** | Token-efficient browser E2E, DOM checks, open controls & screenshots — **`on-demand` (QA Wave only)** (`npm i -g @playwright/cli@latest && playwright-cli install --skills=agents` — `microsoft/playwright-cli`) |
| **Mobile (RN/Expo / Flutter)** | **`mobile-e2e-qa`** | Simulator E2E (Maestro / Detox / Flutter `integration_test`) + native gestures/safe-area (`vercel-react-native-skills` for RN/Expo) |
| **React / Next.js Web UI** | Vetted framework & a11y skills | e.g., `vercel-react-best-practices`, `vercel-composition-patterns`, `web-design-guidelines` (`vercel-labs/agent-skills`) |
| **FigCraft Used (`has_figcraft`)** | **`project-figcraft`** | Unified custom Tier 3 skill with `references/` split for **design-time authoring** (`figcraft-cli`/MCP, Gate 0 reference craft, anti-"box-soup", 10-Point Craft Check) and **Phase C parity** (`design-manifest.json`, `exports/*.png`, live screenshot diff loop) |
| **Remote or Local DB** | **`project-data-and-mocks`** | Custom Tier 3 skill covering Mock→Real swap, migrations, WAL/transactions, N+1 prevention & seeds |

*(Note: DRY code review, build-error recovery without `@ts-ignore`, and security hygiene belong cleanly inside `project-conventions` or focused reviewer skills—avoid fragmenting trivial rules into 8 separate generic skills!)*

## 2. Tier 2 — Registry Discovery & Live-Docs Generation Commands

Run targeted searches **only** for complex/fast-moving libraries, ORMs, UI primitives, or integrations in `docs/ARCHITECTURE.md`:

```bash
# Open Agent Skills Registry (skills.sh)
npx skills find <library-or-framework>
npx skills add <owner/repo> --skill <skill-name>

# Context7 Skills Registry & Live-Doc Distillation
npx ctx7 skills search <library>
npx ctx7 skills install <owner/repo> <skill-name>
npx ctx7@latest library <library-name> "<idioms, breaking changes, pitfalls>"
```

**High-Trust Sources** *(always run the security & version audit before activating)*:
`microsoft/playwright-cli`, `upstash/context7`, `vercel-labs/agent-skills`, `anthropics/skills`, `obra/superpowers`, `affaan-m/ecc`, plus official vendor repos (Supabase, Drizzle, Prisma, Expo, Stripe, Better Auth, Tailwind, FastAPI, Flutter, Tauri).

## 3. Right-Sizing Filter
- **Target 5–9 focused skills** for standard apps (~12 max for polyglot/monorepo apps).
- **Default `priority: "on-demand"`** in manifest—mark `"must-load"` only for tiny project deltas not in `AGENTS.md`.
- **Zero verbose essay bloat**: Trim/replace 100+ line motivational skills (e.g., "Rationalization Prevention" tables) with tight checklists; never duplicate `AGENTS.md` inside `project-conventions`.
- **Zero irrelevant bloat**: Exclude skills for unused stacks (no Docker/K8s for a local SPA; no Postgres for a stateless CLI).
- **Consolidate trivial overlaps**: Merge tightly coupled project conventions rather than spawning micro-skills with colliding triggers.
