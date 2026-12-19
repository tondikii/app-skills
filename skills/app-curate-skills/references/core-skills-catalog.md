# Core Skills & Discovery Catalog

> Include ONLY skills matching active layers in `ARCHITECTURE.md` and `DESIGN.md`.

## 1. Tier 1 — Core Defaults (Default `on-demand`)

| Condition | Skill | Source / Notes |
| :--- | :--- | :--- |
| Universal | `context7` | `upstash/context7` (`npx ctx7@latest setup`, CLI mode) — live versioned docs |
| Universal | `systematic-debugging` | **Local 15–25 line micro-skill** (loaded on failure; avoid 100+ line essay skills) |
| Web / PWA UI | `playwright-cli` | `microsoft/playwright-cli` (`npm i -g @playwright/cli@latest && playwright-cli install --skills=agents`) — QA wave only |
| Mobile | `mobile-e2e-qa` | Maestro / Detox / Flutter `integration_test` (+ `vercel-react-native-skills` for RN/Expo) |
| React / Next.js | Framework & a11y | e.g., `vercel-react-best-practices`, `vercel-composition-patterns`, `web-design-guidelines` (`vercel-labs/agent-skills`) |

*(Fold verification-before-completion into `AGENTS.md` as 4 bullets—do NOT install a verbose external essay skill.)*

## 2. Tier 2 — Registry Discovery (Tricky / Fast-Moving Libs Only)

```bash
npx skills find <lib> && npx skills add <owner/repo> --skill <name>
npx ctx7 skills search <lib> && npx ctx7 skills install <owner/repo> <name>
npx ctx7@latest library <lib> "<idioms, breaking changes, pitfalls>"
```
High-trust sources (still run security/version audit): `microsoft/playwright-cli`, `upstash/context7`, `vercel-labs/agent-skills`, `anthropics/skills`, `obra/superpowers`, `affaan-m/ecc`, and official vendor repos.

## 3. Tier 3 — Lean Custom Project Skills (≤50–70 lines, zero `AGENTS.md` copy)
- `project-conventions` *(always)*: stack traps & file-placement nuances not in `AGENTS.md`.
- `project-design-system` *(if `has_ui`)*: points to `docs/DESIGN.md` (no copied token tables), `CMP-*` reuse, primitive lock, raw-control bans.
- `project-figcraft` *(if `has_figcraft`)*: `references/authoring.md` (CLI/MCP, anti-"box-soup", 10-Point Craft Check) + `references/parity.md` (manifest, screenshot diff).
- `project-data-and-mocks` *(if persistent)*: Mock→Real seam, migrations, seeds, WAL/tx/N+1.
- `project-domain-rules` *(only if complex `BR-*` math/state machines/SDKs)*.

## 4. Right-Sizing Filter
5–9 skills (~12 max monorepo/polyglot) | `priority: "on-demand"` default (`must-load` only for tiny non-`AGENTS.md` deltas) | reject essay bloat & unused stacks | merge overlapping micro-skills.
