# Changelog

## 2.1.1 — 2026-12-26

### Breaking Changes
- **`install-project-kit.mjs` hook flags:** replaced `--with-hooks` and `--remove-hooks` (which auto-edited `.agents/hooks.json`, `.claude/settings.json`, and `.opencode/plugins/app-skills-session.mjs`) with read-only `--print-hooks` that outputs manual setup snippets to stdout. See `docs/COMPATIBILITY.md` for manual hook setup.

### Changed
- **Shared harness adapters (`shared/harness-adapters.md`):** replaced explicit hook config file paths with pointers to `docs/COMPATIBILITY.md` and synced across all 7 skills.
- **Offline/passive external skill curation (`app-prepare`, `app-plan`):** removed imperative `Run npx skills find <name>` and `Fetch or clone` instructions; clarified `prepare-project.mjs --apply` is 100% offline/local; moved external skill auditing to a user-provided local staging folder flow.
- **User-provided design references (`app-design`):** clarified that web/design URL processing runs only when the user explicitly provides the URL, never automatically.
- **Explicit write-scope safety notes:** accurately documented `appctl.mjs` reversible local writes (`.agents/`, `DESIGN.md` move on `migrate`, and `<git-dir>/app-skills-verification.json` on `mark-verified`) across `app-workflow`, `state-schema.md`, `app-architect`, and `app-execute`.

## 2.1.0 — 2026-12-26

### Added
- **`appctl.mjs` speed & safety commands:** `inspect [--json]` (single-shot workspace/git/manifest/docs/prepare-fingerprint probe), `transition` (atomic invariant-checked state mutator), `next-ids [--json]`, `check links` (relative + GFM `#anchor` check), and `check brief`.
- **Parallel design tooling:** `check-prototype.mjs` adds bounded `--concurrency` pool, in-context `emulateMedia` reduced-motion audit, and automated UI craft checks (raw `<select>`/`input[type=date]` lock, `<16px` mobile input font, placeholder/AI-filler text, `tokens.css` sanity). `fetch-references.mjs` adds parallel `itunes` downloads and single-browser `capture --batch=<json|-> --contact-sheet`.
- **Byte/token budget & validator gates:** `.gitattributes` (LF normalized), `scripts/budgets.json`, `scripts/measure-budgets.mjs`, GFM `#anchor` verification, LF drift checks, SDO frontmatter checks, TOC enforcement (`>100` lines), and `npm run budgets`.
- **Eval & telemetry upgrades:** `eval-triggers.mjs` validates `triggers-holdout.json` schema, runs TF-IDF description retrieval against actual `SKILL.md` descriptions, tightens `MAX_JACCARD` to `0.35`, and extracts `instruction_bytes` + `duplicate_shared_reads` across Codex/Claude/OpenCode/Antigravity traces.

### Changed
- **Context & token optimization:** Read-once session protocol (`shared/interaction-protocol.md` + `shared/harness-adapters.md`), trigger-only SDO descriptions across all 13 skills/add-ons/kit skills, centralized direct-invocation state setup in `state-schema.md#direct-invocation`, and deduplicated `app-architect`, `app-design`, `app-plan`, and `app-prepare` references (`full_nextjs_ui`: `155,217 B` -> `102,199 B`, `-34.2%`; `feature_no_ui`: `44,142 B` -> `32,151 B`, `-27.2%`; `quick_recovery`: `22,113 B` -> `11,116 B`, `-49.8%`).
- **Split `execution-protocols.md`** into three focused one-level-deep files: `delegation-and-parallel.md`, `recovery-and-review.md`, and `exit-gate-report.md`.
- **Faster test suite:** parallelized `tests/check-prototype.test.mjs`, cutting full `node --test` duration from `~104.6 s` to `~21 s` (with 81 tests).
- **Docs parity:** updated `README.md`, `WORKFLOW_CONTRACT.md`, `MIGRATION.md`, `COMPATIBILITY.md`, `state-schema.md`, `bench/README.md`, and `evals/README.md`.

### Fixed
- `ReferenceError` crash in `evals/grade-compliance.mjs` (`sawPassingVerify` / `unverifiedClaim` dead line).
- Broken `#3-visual-qa-rule` anchors in `e2e-web.md` and `e2e-mobile.md`, plus stale `execution-protocols.md` link in `git-safety.md` and `#task-mode` anchor in `app-workflow/SKILL.md`.
- Dangling `temp.md` reference in `bench/README.md` and missing `pantry-quick` usage doc in `evals/grade-project.mjs`.

## 2.0.0 — 2026-12-25

### Breaking Changes
- Consolidated 11 skills into 6: `app-workflow`, `app-define`, `app-architect`, `app-design`, `app-plan`, `app-execute`.
- Removed v1 skills: `app-prd`, `app-spec`, `app-architecture`, `app-flows`, `app-curate-skills`, `app-design-subagents`, `app-plan-milestones`, `app-agents-md`, `app-execute-milestone`, `app-figcraft-design` (moved to `addons/app-design-figcraft`).
- Workflow state schema bumped from `version: 1` to `version: 2` (automatic migration via `appctl.mjs migrate` with `.v1.bak` backup).
- `DESIGN.md` moved from `docs/DESIGN.md` to repository root (Google/Stitch/Open Design/Impeccable convention).

### Added
- **Cross-harness shared protocol** (`shared/interaction-protocol.md`, `shared/harness-adapters.md`, `scripts/sync-shared.mjs`) supporting Antigravity, Claude Code, Codex, and OpenCode with one-question-per-turn text fallback.
- **3 workflow tracks** (`full`, `feature`, `quick`) and **3 approval gates** (Scope, Architecture+Design, Plan) plus Milestone Exit Gate.
- **`appctl.mjs`** zero-dependency Node CLI (`status`, `migrate`, `check ids|state|agents|readme`, `decide`).
- **Design-as-code pipeline**: Google `DESIGN.md` template, `export-tokens.mjs` (CSS vars + Tailwind), HTML prototype + Playwright screenshot protocol, 10-point quality bar, pinned `@google/design.md@0.5.0` lint and `impeccable@4.13.20 detect`.
- **Stack and standards handoff**. Project architecture records selected rules and compatibility checks. `AGENTS.md` links them, and task planning and execution carry them into verification.
- **Optional add-ons**: `addons/app-design-figcraft`, `addons/app-design-opendesign`.
- **Ready-made project kit** (`app-debugging`, `app-verification`, `app-review`, `project-design-system`, 4 canonical subagents) and `install-project-kit.mjs` emitting `.claude/agents/*.md`, `.codex/agents/*.toml`, `.opencode/agents/*.md`, and `CLAUDE.md`.
- **Mandatory `README.md` template**, CI templates, Git Safety protocol, Web & Mobile E2E protocols, NFR/a11y/security gates.
- **Repo validator & CI**: `scripts/validate-skills.mjs`, `node --test tests/`, `.github/workflows/validate.yml`, and `bench/` kit.
- **Docs**: `docs/UPSTREAM_PINS.md`, `docs/MIGRATION.md`, `docs/COMPATIBILITY.md`, updated `README.md` and `docs/WORKFLOW_CONTRACT.md`.
- **`appctl.mjs` v2.1**: gate-vs-step and `active_milestone` checks, `INDEX.md` link & `ADR-*` checks, `check lock`, `check all`, `decisions [--limit=N]`, `status` decisions summary, and `status --json`.
- **External skill auditor & upstream pinning**: `skills/app-plan/scripts/audit-external-skill.mjs` with deterministic SHA-256 hashing and lockfile verification, `external-skills-audit.md`, pinned `@lhci/cli@0.18.0` and `playwright@1.66.1`, and validator guards against `@latest` / unpinned `npx --yes`.
- **Project-kit safe update & optional session hooks**: `--no-overwrite` and `--check` flags on `install-project-kit.mjs`; zero-dep read-only `session-start.mjs` with `--with-hooks` / `--remove-hooks` (Antigravity, Claude Code, OpenCode).
- **3-layer automated eval suite (`evals/`)**: multilingual EN/ID `triggers.json`, `eval-triggers.mjs` (Jaccard overlap + offline CI routing + optional live runner), `grade-compliance.mjs`, and `grade-project.mjs`.
- **Open benchmark kit vs `obra/superpowers` (`bench/`)**: zero-dep `pantry-base` brownfield starter app, `init-brownfield-fixture.mjs`, `summarize.mjs`, updated `results-template.csv`, and honest `bench/RESULTS.md`.
- **Real showcase index (`examples/README.md`)**: links to `tondikii/app-skills-showcase-pantry` with gate checklist and grading commands.
- **Release & marketplace manifests**: root `package.json` (`2.0.0`), `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `scripts/prepare-release.mjs`, `.github/workflows/release.yml`, and manifest/version parity validation in `scripts/validate-skills.mjs`.
