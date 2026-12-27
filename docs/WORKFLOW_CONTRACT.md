# Workflow Contract (v2)

Authoritative contract for `app-skills` v2. Shared fragments live in `shared/` and are synced into every skill via `node scripts/sync-shared.mjs`.

## 1. Core Skills (7)

`app-workflow` -> `app-define` -> `app-architect` -> `app-prepare` -> `app-design` -> `app-plan` -> `app-execute`.

`app-prepare` is tracked in `.agents/workflow-state.json` and curates project skills and designs the subagent roster when its step is pending or its inputs changed. Feature preparation uses the active brief and existing architecture. Headless preparation precedes `app-plan`. The same skill can update either selection on request. The manifest and active roster table guide design and execution, and the plan carries `Role` and `Skills` hints per task.

## Stack and standards handoff

- `app-define` records product and deployment constraints. `app-architect` drafts architecture and flows first, then adapts `docs/CODE_STANDARD.md` to that architecture on greenfield repos before the combined gate; brownfield convention docs are preserved. Architecture remains SSOT for stack, folder structure, import boundaries, and Wave 0 gates. Reconcile the standard when architecture changes during review. [Tech Stack Guide](../skills/app-architect/references/tech-stack-guide.md) · [Code Standard Guide](../skills/app-architect/references/code-standard-guide.md)
- `app-plan` links approved choices and rules from `AGENTS.md` and applicable task sections. It schedules baseline proofs and shared enforcement in Wave 0 and feature-specific evidence in the affected tasks. Existing projects can point to their established instructions, standards, and checks. Scoped architecture changes for an existing app go through the existing feature Plan gate.
- `app-execute` uses the applicable task and repo rules in milestone and quick modes, records the automated check outcomes, and inspects the diff for rules that require judgment.

## Milestone sequencing and execution

Each milestone ships a runnable vertical slice with a reproducible User Test Script and observable outcomes. Use the approved prototype as the design handoff and include scoped real persistence and integrations. Use test fixtures and mocks for focused verification. Order cohesive tasks by prerequisites, early risk proofs, and user value. Give each task concrete acceptance evidence and clear ownership.

At execution, apply available skills whose phases and triggers match and use active roster roles when they improve delivery or verification. Parallel writers require stable contracts, disjoint ownership, and separate worktrees from an integrated starting point. The lead integrates commits sequentially and verifies combined behavior before releasing dependents. Record task evidence and verify the final milestone commit before requesting user approval.

## Design handoff

`app-design` guides style and palette alignment via two sequential stops (Stop 1 Style Direction, Stop 2 Color Palette) backed by a self-contained visual explorer (`docs/design/style-explorer.html` from `render-explorer.mjs`), auto-skipping either stop when the user supplies references or palette colors (or when a feature track reuses existing `DESIGN.md`). Optional public-only web search is permitted solely for niche domains or explicit user requests without bypassing auth/paywall/CAPTCHA gates. Prototypes are adaptive zero-build HTML (`index.html` single-file, modular `<script defer>`, or multi-surface HTMLs) emitted by `scaffold-prototype.mjs` with token-wired motion CSS and `window.PROTO.ui` primitives. `app-prepare` bundles Tier 1 `ui-prototype-craft` and conditional `ui-designer` (parallel only for `>=4` screens / multi-surface) and emits a greenfield bootstrap `AGENTS.md` (`<!-- app-skills:bootstrap-agents -->`) that `app-plan` upgrades. Tiered self-review runs `check-prototype.mjs --screenshots=core --fast-probe` (100% DOM/a11y/flow/anti-slop checks, PNGs for `Core` screens). UI tasks point to root `DESIGN.md` handoff, prototype module, and deep links.

## 2. Tracks (3)

- `full`: greenfield apps. Runs all skills with 3 approval gates before coding.
- `feature`: existing apps adding/extending a feature. Uses `docs/changes/<NNN>-<slug>.md`, optional `app-design` delta if new UI, 1 milestone in `app-plan`, back-syncs `docs/SPEC.md` at Exit Gate.
- `quick`: bugfixes or small tweaks. Runs `app-execute` in task mode on `fix/<slug>`; no state file required.

## 3. Approval Gates (3 + Exit Gate)

| Gate | End of | State flag |
| --- | --- | --- |
| Scope | `app-define` | `gates.scope` |
| Architecture + Design | `app-design` (or `app-plan` entry for a headless full track) | `gates.architecture_design` |
| Plan | `app-plan` | `gates.plan` |
| Milestone Exit | `app-execute` (per milestone) | `appctl mark-verified` (worktree-local git record) -> `user_approved` (milestone/INDEX status) |

Between gates, agents work autonomously and pause for required decisions, destructive ops, secrets/credentials, effects outside the repo, or 3 failed recovery attempts.

## 4. Interaction Rules

- Follow `shared/interaction-protocol.md` and `shared/harness-adapters.md`.
- Auto-log safe reversible defaults via batched `appctl decide`; batch 1–4 independent unsettled decisions per turn and wait for a real answer before any further work. End the turn for nonblocking tools and text.
- Interview adaptively without quotas. Only explicit, presented defaults may be accepted; never infer approval for gates or consequential decisions.
- Keep chat brief. Put project-specific decisions and actionable evidence in the artifacts. Each skill verifies completion in its existing workflow step with checks proportional to scope and risk.
- Skill content is English; agent replies match the user's language.

## 5. State Schema (v2)

`.agents/workflow-state.json` uses `version: 2`, `track`, 5 planning steps (`app-define`, `app-architect`, `app-prepare`, `app-design`, `app-plan`), `gates`, `active_milestone`, and `migrated_from`. Legacy v2 files containing `design_addon` remain accepted. Validate with `node .agents/bin/appctl.mjs check state`.

## 6. Authoring & CI Rules

Every skill must pass `node scripts/validate-skills.mjs` (and `node scripts/measure-budgets.mjs --check`):
- YAML frontmatter `name` matches folder name (lowercase `[a-z0-9-]`, max 64 chars).
- Trigger-only SDO `description` starts with `Use when `, 12–35 words, `<= 300` chars, third-person (including `project-kit/skills/`).
- `SKILL.md` <= 400 lines; reference `.md` files > 100 lines include a `## Contents` TOC near the top.
- All relative links and GFM `#anchors` resolve across `skills/`, `docs/`, `evals/`, `bench/`, `examples/`, and `README.md` (no Windows backslashes).
- LF line endings enforced via `.gitattributes` and validator.
- Byte/token budgets in `scripts/budgets.json` pass with zero regressions.
- No harness-specific tool names outside `shared/harness-adapters.md` (and synced `_shared-*.md` copies).
- `node scripts/sync-shared.mjs --check` passes with zero drift.

## 7. Upstream Tooling Policy

Third-party tools are pinned in [UPSTREAM_PINS.md](UPSTREAM_PINS.md). Never auto-run installer scripts that pipe from curl or attach agent hooks (e.g., `impeccable install`). Use bundled scripts and audited, pinned checks only (e.g., `@google/design.md lint`).
