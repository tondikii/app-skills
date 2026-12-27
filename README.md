# app-skills

**Cross-harness workflow skills for building, extending, and fixing apps with AI coding agents.**

Compatible with **Antigravity**, **Claude Code**, **Codex**, **OpenCode**, and any other CLI agent via plain-text fallback. Requires **Node.js >= 18** for zero-dependency helper scripts. License: [MIT](LICENSE).

---

## Why app-skills?

AI coding agents often either rush straight into unarchitected code or stall with endless approval prompts. **app-skills v2** gives them a tight, repeatable engineering pipeline:

- **7 core skills** covering product definition, architecture, project preparation, UI design, milestone planning, and verified execution.
- **3 tracks (`full`, `feature`, `quick`)** so a bugfix does not drag you through a full product spec.
- **3 approval gates before code** (down from ~17 in v1): Scope, Architecture + Design, and Plan — plus a Milestone Exit Gate after tests and visual checks pass.
- **Design-as-code**: root `DESIGN.md` (Google format), exported CSS/Tailwind tokens, one interactive HTML prototype, Playwright screenshots, and accessibility checks.
- **Harness-agnostic**: shared interaction protocols synced across every skill, zero-dependency Node scripts, and safe adapters for every major coding agent.

---

## Quick Start

### 1. Install

**Via `skills` CLI** (from a local clone or GitHub):

```bash
npx skills add tondikii/app-skills
# or inspect first from a local checkout:
npx skills add . --list
```

**Via Claude Code plugin marketplace** (`.claude-plugin/marketplace.json`):

```bash
/plugin marketplace add tondikii/app-skills
/plugin install app-skills@app-skills-marketplace
```

**Manual install:** copy `skills/` into your harness's skills directory (see [Install & Harness Compatibility](#install--harness-compatibility)).

### 2. Start Working

Trigger the router skill (`app-workflow`) with a natural prompt — it detects the right track automatically:

| What you want | Example prompt | Track selected |
| --- | --- | --- |
| New app from scratch | `"Use app-workflow to build a personal pantry tracker web app."` | `full` |
| Add/extend a feature | `"Add barcode scanning to this existing app using app-workflow."` | `feature` |
| Fix a bug / small tweak | `"Fix the duplicate item bug on checkout."` | `quick` |

### For AI Agents (Fast Orientation)

If you are an AI agent reading this repository:

1. **Entry point:** start at [`skills/app-workflow/SKILL.md`](skills/app-workflow/SKILL.md). It detects `full` / `feature` / `quick`, reconciles state with disk via `appctl.mjs status`, migrates v1 state if needed, and routes you to the next skill.
2. **Authoritative rules:** follow [`docs/WORKFLOW_CONTRACT.md`](docs/WORKFLOW_CONTRACT.md) and [`shared/interaction-protocol.md`](shared/interaction-protocol.md).
3. **Interaction rule:** auto-log safe reversible defaults with batched `appctl decide`; batch 1–4 independent unsettled decisions in one picker or numbered card and wait for an answer before further work. End the turn after plain-text questions or nonblocking tool calls. Reply in the user's language (skill files remain English).
4. **Hard guardrails:**
   - Never edit `gates` in `.agents/workflow-state.json` without explicit user approval.
   - Never auto-run `curl | sh` installers or `impeccable install` (see [`docs/UPSTREAM_PINS.md`](docs/UPSTREAM_PINS.md)).
   - Never commit directly to `main`, force-push, or commit secrets (`.env`).
   - Record autonomous decisions with `node .agents/bin/appctl.mjs decide "<what>" "<why>" "<risk>"`.

---

## How the Pipeline Works

```mermaid
flowchart LR
    W["app-workflow<br/>(track router)"] --> D["app-define<br/>PRD + SPEC"]
    D --> G1{{"Gate 1<br/>Scope"}}
    G1 --> A["app-architect<br/>ARCH + STANDARDS + FLOWS"]
    A --> R["app-prepare<br/>skills + roster"]
    R --> U["app-design<br/>DESIGN.md + prototype"]
    R -. "headless" .-> G2
    U --> G2{{"Gate 2<br/>Arch + Design"}}
    G2 --> P["app-plan<br/>milestones + CI"]
    P --> G3{{"Gate 3<br/>Plan"}}
    G3 --> E["app-execute<br/>waves + tests + review"]
    E --> GE{{"Exit Gate<br/>Verified build"}}

    W -. "feature" .-> FB["app-define<br/>(feature brief)"]
    FB -.-> RF["app-prepare<br/>skills + roster"]
    RF -. "if UI" .-> UD["app-design<br/>(delta)"]
    RF -. "no UI" .-> PF["app-plan<br/>(1 milestone)"]
    UD -.-> PF
    PF -. "Brief + Plan" .-> G3

    W -. "quick" .-> Q["app-execute<br/>(task mode)"]
```

| Track | When to use | Route | Pre-code gates | State file |
| --- | --- | --- | --- | --- |
| `full` | Empty repo / new app | `app-define` → *Gate 1* → `app-architect` → `app-prepare` → `app-design` *(if UI)* → *Gate 2* → `app-plan` → *Gate 3* → `app-execute` | 3 | `.agents/workflow-state.json` |
| `feature` | Existing app + add/extend feature | `app-define` (feature brief) → `app-prepare` → `app-design` *(delta, if UI)* → `app-plan` (1 milestone) → *Gate 3 (Brief + Plan)* → `app-execute` | 1 | `.agents/workflow-state.json` |
| `quick` | Bugfix / small tweak | `app-execute` (task mode on `fix/<slug>`) | 0 *(unless risky)* | Not required |

Between gates, agents work autonomously and pause for needed decisions, destructive operations, secrets/credentials, effects outside the repo, or 3 failed recovery attempts.

---

## Core Skills (`skills/`)

| Skill | Role | Interview | Main outputs |
| --- | --- | --- | --- |
| [`app-workflow`](skills/app-workflow/SKILL.md) | Router, track detection, v1→v2 migration, `appctl.mjs` setup | 1 if ambiguous | `.agents/workflow-state.json`, `.agents/bin/appctl.mjs` |
| [`app-define`](skills/app-define/SKILL.md) | Product scope + testable spec (or feature brief) | Adaptive | `docs/PRD.md`, `docs/SPEC.md` (or `docs/changes/<NNN>-<slug>.md`) |
| [`app-architect`](skills/app-architect/SKILL.md) | Stack, Code Standards, persistence seam, Wave 0 + CI, flow map | Adaptive | `docs/ARCHITECTURE.md`, `docs/CODE_STANDARD.md`, `docs/FLOWS.md` |
| [`app-prepare`](skills/app-prepare/SKILL.md) | Curate and audit skills, define active roles, and generate harness adapters | — | `.agents/skills-manifest.json`, `.agents/subagents/ROSTER.md`, role definitions |
| [`app-design`](skills/app-design/SKILL.md) | Guided Stops 1–2 (`style-explorer.html`), `DESIGN.md`, animated anti-slop HTML prototype, Core PNG self-review | Stops 1–2 + Gate 2 | `DESIGN.md`, `docs/design/style-explorer.html`, `docs/design/prototype/`, `docs/design/screens/` |
| [`app-plan`](skills/app-plan/SKILL.md) | Milestones, task handoffs, `AGENTS.md`, `README.md`, CI | — | `docs/tasks/`, `AGENTS.md`, `README.md`, `.github/workflows/ci.yml` |
| [`app-execute`](skills/app-execute/SKILL.md) | Wave execution (RED→GREEN→commit, review, Exit Gate) or quick task mode | Adaptive | Verified milestone branch or fix branch |

### Stack and Code Standards

`app-architect` drafts architecture and flows first, then adapts a standalone `docs/CODE_STANDARD.md` (greenfield) to the architecture before the combined gate. Architecture §8 links the standard; architecture remains SSOT for stack, folders, boundaries, and Wave 0 gates. Brownfield conventions are preserved. [Tech Stack Guide](skills/app-architect/references/tech-stack-guide.md) · [Code Standard Guide](skills/app-architect/references/code-standard-guide.md)

`app-plan` links the project's active stack and standards from `AGENTS.md` and puts the relevant checks in task plans. `app-execute` reads the rules for the affected paths and flows before each change. Existing apps can keep their convention files and check commands and link to them from their instructions.

Preparation runs when the selection or roster is missing or its inputs changed. Call `app-prepare` directly to update skills, roles, or both during a project. Design and execution use the current roster and load selected skills on demand.

---

## What It Generates in Your Project

After running through `app-plan` on a `full` track project, the target app has a clean, self-documenting structure:

```text
your-app/
├── AGENTS.md                        # Stack and standards pointers, commands, git safety
├── CLAUDE.md                        # Generated for Claude Code (@AGENTS.md)
├── DESIGN.md                        # Root visual system & tokens (Google format)
├── README.md                        # Real quickstart & shipped features (no placeholders)
├── .github/workflows/ci.yml         # Wave 0 CI pipeline (typecheck, lint, test, build, E2E)
├── .agents/
│   ├── workflow-state.json          # v2 state, track, gates, active_milestone
│   ├── decisions.md                 # Logged autonomous decisions
│   ├── bin/appctl.mjs               # Local copy of zero-dep workflow CLI
│   ├── skills/                      # Project kit: app-debugging, app-verification, app-review,
│   │                                #   project-design-system, ui-prototype-craft
│   ├── skills-manifest.json         # Selected skills, phases, and triggers
│   └── subagents/                   # Active roster incl. ui-designer (when has_ui)
├── .claude/agents/*.md              # Generated when Claude Code adapter enabled
├── .codex/agents/*.toml             # Generated when Codex adapter enabled
├── .opencode/agents/*.md            # Generated when OpenCode adapter enabled
└── docs/
    ├── PRD.md                       # Vision, personas, V1 scope, non-goals
    ├── SPEC.md                      # Entities, BR-*, Given/When/Then FR-*, access matrix, NFR-*
    ├── ARCHITECTURE.md              # Stack, folders, boundaries, persistence seam, ADR-*, Wave 0
    ├── CODE_STANDARD.md             # Standalone cross-layer code standard (greenfield)
    ├── FLOWS.md                     # Nav map, SCR-*, FLW-*, E2E matrix
    ├── design/                      # style-explorer.html, HTML prototypes, Core PNGs (optional references/)
    ├── changes/                     # Feature briefs (feature track)
    └── tasks/                       # INDEX.md + M1-*.md, M2-*.md, ...
```

---

## Built-in Helper Scripts (Zero Dependencies)

All scripts run on Node.js >= 18 using built-in modules only:

| Script | Key commands / flags | What it does |
| --- | --- | --- |
| [`skills/app-workflow/scripts/appctl.mjs`](skills/app-workflow/scripts/appctl.mjs) | `status [--json]`, `inspect [--json]`, `bootstrap`, `migrate`, `transition [flags]`, `next-ids [--json]`, `mark-verified <sha>`, `check <all\|ids\|state\|agents\|readme\|lock\|links\|brief>`, `decide`, `decisions [--limit=N]` | Single-shot workspace probe, atomic state transitions, ID allocation, v1→v2 migration, and ID/link/brief/ADR/lockfile checks. |
| [`skills/app-plan/scripts/install-project-kit.mjs`](skills/app-plan/scripts/install-project-kit.mjs) | `--target=<dir>`, `--harness=auto\|all\|antigravity,claude,codex,opencode`, `--skills=<names>`, `--roles=<names>`, `--dry-run`, `--no-overwrite`, `--check`, `--print-hooks` | Installs kit skills, updates the active roster and harness adapters, and optionally prints manual `SessionStart` hook snippets (read-only). |
| [`skills/app-design/scripts/export-tokens.mjs`](skills/app-design/scripts/export-tokens.mjs) | `export-tokens.mjs DESIGN.md out.(css\|js\|json) [--tailwind \| --json]` | Exports design tokens from `DESIGN.md` to CSS variables, optional Tailwind config, or resolved JSON. |
| [`skills/app-design/scripts/render-explorer.mjs`](skills/app-design/scripts/render-explorer.mjs) | `--input=<json> --out=<html> [--tab=styles\|palettes]` | Generates self-contained `file://`-safe interactive style & palette visual explorer with 6 mockup layouts, blend `%`, and WCAG badges. |
| [`skills/app-design/scripts/scaffold-prototype.mjs`](skills/app-design/scripts/scaffold-prototype.mjs) | `--topology=auto\|compact\|modular\|multi-surface [--surfaces=...]` | Parses `FLOWS.md` `Priority` -> `core: true` and scaffolds animated CSS + accessible `window.PROTO.ui` kit. |
| [`skills/app-design/references/check-prototype.mjs`](skills/app-design/references/check-prototype.mjs) | `--screenshots=core\|all\|none`, `--fast-probe`, `--concurrency=4`, `--only=<pngs>`, `--link=<url> --viewport=<vp>` | Parallel Playwright/axe checker with tiered PNG capture, fast in-place probing, anti-slop/emoji checks, reduced-motion, and craft guards. |
| [`scripts/measure-budgets.mjs`](scripts/measure-budgets.mjs) | `--check`, `--markdown`, `--json` | Enforces byte & token budgets from `scripts/budgets.json` across skills, shared protocols, and tracks. |
| [`skills/app-plan/scripts/audit-external-skill.mjs`](skills/app-plan/scripts/audit-external-skill.mjs) | Audits external skills with SHA-256 hashing & lockfile checks | Verifies third-party skills before bringing them into a project. |
| [`skills/app-workflow/scripts/session-start.mjs`](skills/app-workflow/scripts/session-start.mjs) | Manual setup (`--print-hooks`) | Read-only session startup context injection for Antigravity, Claude Code, and OpenCode. |

---

## Install & Harness Compatibility

Status reflects verified evidence in [`docs/COMPATIBILITY.md`](docs/COMPATIBILITY.md). No harness is labeled **Verified E2E** until a live scenario run is recorded in [`bench/RESULTS.md`](bench/RESULTS.md); adapter tests alone do not establish live interaction compliance.

| Harness | Status | Skills dir | Instructions | Adapters generated by `install-project-kit.mjs` |
| --- | --- | --- | --- | --- |
| **Antigravity** | Adapter-Tested | `.agents/skills` | `AGENTS.md` | Canonical `.agents/`, optional `.agents/hooks.json`; native question/subagent/steps adapters |
| **Claude Code** | Adapter-Tested | `.claude/skills` | `CLAUDE.md` (`@AGENTS.md`) | `.claude/agents/*.md`, optional `hooks.SessionStart` in `.claude/settings.json` |
| **Codex** | Adapter-Tested | `.agents/skills` | `AGENTS.md` | `.codex/agents/*.toml` |
| **OpenCode** | Adapter-Tested | `.agents/skills` | `AGENTS.md` | `.opencode/agents/*.md`, optional `.opencode/plugins/app-skills-session.mjs` |
| **Any other agent CLI** | Fallback | Any | `AGENTS.md` | Uses `appctl.mjs` + 1–4 independent numbered text questions/turn |

### Project Kit & Optional SessionStart Hooks

Install, update, or check project-kit files (including optional read-only `SessionStart` hooks) in a target project. Pass `--skills`, `--roles`, or both for a selective install; an empty `--roles=` clears the active roster, and omitting both installs the full kit.

```bash
# Install a selected kit skill and activate two roles for Codex
node skills/app-plan/scripts/install-project-kit.mjs --target=/path/to/app --harness=codex --skills=app-review --roles=implementer,reviewer

# Print optional manual SessionStart hook snippets (read-only; modifies no files)
node skills/app-plan/scripts/install-project-kit.mjs --target=/path/to/app --harness=all --print-hooks

# Update safely without overwriting customized files
node skills/app-plan/scripts/install-project-kit.mjs --target=/path/to/app --no-overwrite

# Detect drift against the template kit
node skills/app-plan/scripts/install-project-kit.mjs --target=/path/to/app --check
```

### Codex Optional Experimental Flag

By default, Codex exposes `request_user_input` only in Plan mode, so `app-*` skills fall back cleanly to **1–4 independent numbered text questions per turn**. To opt into interactive prompts in Default mode, you can enable Codex's **experimental** flag (`stage: UnderDevelopment`, default `false`, verified 2026-12-24 in `openai/codex`):

```toml
# ~/.codex/config.toml (optional, experimental)
[features]
default_mode_request_user_input = true
```

Or run `codex features enable default_mode_request_user_input`. Skills never depend on this flag.

---

## Design-as-Code & Quality Gates

- **Product-grounded, model-native UI:** translates `PRD.md`, `SPEC.md`, `FLOWS.md`, and `ARCHITECTURE.md` directly into root `DESIGN.md` tokens, preserving each AI model's aesthetic strengths with zero mandatory reference-discovery stop. Optional user-provided references (photos/screenshots, videos, web/design URLs, brand notes) are stored under `docs/design/references/` only when supplied and translated into `Adopt`/`Avoid` principles. Adaptive zero-build prototypes (`index.html` compact/modular `<script defer>`, or separate `web.html`/`mobile.html`/`desktop.html` behind a review hub) run offline over `file://`.
- **Screenshot critique:** compare representative Playwright captures (and any user-provided references) across desktop and mobile, light and dark as scoped. The review covers hierarchy, layout, typography, density, mobile ergonomics, and usability.
- **Execution Exit Gate:** before a milestone is marked ready for user approval, `app-execute` requires passing typecheck/lint/unit/integration/build, committed E2E tests (Playwright + axe-core WCAG gate), visual parity comparison, NFR gates (Lighthouse, bundle size, dependency audit), diff-scoped review (0 CRITICAL/HIGH), and a verified Quickstart `README.md`.
- **Pinned tooling:** third-party package versions and licenses are logged in [`docs/UPSTREAM_PINS.md`](docs/UPSTREAM_PINS.md). Repo CI rejects `@latest` and unpinned `npx --yes` installs inside skills.

---

## Repository Layout

```text
app-skills/
├── skills/            # 7 core skills including app-prepare
├── shared/            # Source-of-truth interaction protocol & harness adapters
├── scripts/           # sync-shared, validate-skills, measure-budgets, budgets.json, prepare-release
├── tests/             # Node test suite covering scripts & fixtures
├── evals/             # 3-layer automated evals (triggers, compliance, project grader)
├── bench/             # Open benchmark kit vs obra/superpowers + pantry-base fixture
├── examples/          # Real showcase index (tondikii/app-skills-showcase-pantry)
├── docs/              # Contract, compatibility matrix, migration guide, upstream pins
└── .claude-plugin/    # Claude Code plugin & marketplace manifests
```

---

## Development & Validation

Run the repo checks before opening a PR (all use Node >= 18):

```bash
npm run sync:check       # node scripts/sync-shared.mjs --check
npm run validate         # node scripts/validate-skills.mjs
npm run budgets          # node scripts/measure-budgets.mjs --check --markdown
npm test                 # node --test
npm run eval:offline     # node evals/eval-triggers.mjs --mode=offline
npm run release:check    # node scripts/prepare-release.mjs --check
```

After editing files in `shared/`, sync them into every skill:

```bash
npm run sync             # node scripts/sync-shared.mjs
```

---

## Documentation

| Document | Purpose |
| --- | --- |
| [`docs/WORKFLOW_CONTRACT.md`](docs/WORKFLOW_CONTRACT.md) | Authoritative v2 contract (skills, tracks, gates, state, CI rules) |
| [`docs/COMPATIBILITY.md`](docs/COMPATIBILITY.md) | Honest harness compatibility matrix & E2E promotion protocol |
| [`docs/MIGRATION.md`](docs/MIGRATION.md) | Upgrading projects from v1 (11 skills) to v2 (7 skills) |
| [`docs/UPSTREAM_PINS.md`](docs/UPSTREAM_PINS.md) | Verified third-party package versions, licenses, and caveats |
| [`evals/README.md`](evals/README.md) | 3-layer automated evaluation suite (EN + ID triggers, compliance, project grading) |
| [`bench/README.md`](bench/README.md) | Open benchmark kit comparing `app-skills` vs `obra/superpowers` |
| [`examples/README.md`](examples/README.md) | External showcase index (`tondikii/app-skills-showcase-pantry`) & grading guide |
| [`CHANGELOG.md`](CHANGELOG.md) | Release history |

## License

MIT — see [LICENSE](LICENSE).
