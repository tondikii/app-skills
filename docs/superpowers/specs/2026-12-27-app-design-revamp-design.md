# Design — `app-design` Revamp (+ `FLOWS.md` & `app-prepare` Alignment)

> Status: Approved · Date: 2026-12-27

## 1. Intent and Why

Today's `app-design` skips visual direction and color palette discovery entirely ("zero mandatory reference-selection stop") and forbids external reference lookup. While its zero-build HTML prototype scaffolding and Playwright verification are solid foundations, three practical gaps hold back real-world quality and efficiency:

1. **No guided visual alignment before coding HTML:** Users do not get to choose a design style or color palette up front—unlike the structured, ranked, visual-comparison style users value (ranked archetypes, real product references, pros/cons, fit scores, blended recommendations with `%` weights, and credible reference directories), unless they manually write detailed notes beforehand.
2. **Prototype authoring & self-review can be slow and token-heavy:** `scaffold-prototype.mjs` generates empty screen stubs, forcing the agent to re-author boilerplate modal/drawer/select/tab/toast controls, motion CSS, and repetitive `loading`/`empty`/`error` states from scratch on every project. Meanwhile, `check-prototype.mjs` captures and invites visual inspection of every single screen permutation and reloads pages per control probe.
3. **Under-leveraged `FLOWS.md` & `app-prepare`:** `DESIGN.md` expects `CMP-*` IDs from `FLOWS.md`, yet `flows-template.md` never defines a `CMP-*` table or screen `Priority` (`Core` vs `Secondary`). Meanwhile, `app-prepare` installs only `project-design-system` as a bundled design skill (all aesthetic/motion craft skills sit deferred in `gaps[]`) and provides no dedicated UI/prototype subagent role for parallel screen authoring.

This revamp rebuilds `app-design` into a **guided, visual, fast, token-efficient** workflow producing **Balanced High-Craft, fully animated, strictly anti-slop** interactive HTML/CSS/JS prototypes—backed by deterministic Node scripts, sharper `FLOWS.md` contracts, and a dedicated bundled design skill and conditional UI role in `app-prepare`.

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
- **Guided Style Direction (Stop 1, Hybrid):** Present 3–5 ranked design styles grounded in `PRD.md`, `SPEC.md`, and `FLOWS.md` (named real-world product references, design characteristics, pros/cons, fit score `/10`, comparison table, 1 recommended blended direction with `%` weights + visual direction + typography + design principles, and credible external reference websites such as Mobbin, Refero, Page Flows, SaaSFrame, Dribbble, Behance, SaaS UI), paired with a generated local interactive HTML preview (`docs/design/style-explorer.html`) via `render-explorer.mjs` so users see visual mockups in any browser across all CLI harnesses. Allow optional public web search ONLY when a domain is niche or the user explicitly requests it (never bypassing login/paywall/CAPTCHA gates).
- **Multimodal User Style Intake (Auto-Skip):** When the user already provides their own style reference (local images/screenshots, local videos/keyframes, or prompt text/brand notes), extract its visual DNA (`Adopt`/`Avoid`, layout grammar, motion feel, typography voice) and auto-skip Stop 1 (pausing only if unreadable or conflicting).
- **Guided Color Palette Selection (Stop 2, Hybrid + Custom):** Tailored to the chosen style, present 3–4 WCAG-checked palettes + 1 recommendation (light + dark tokens when scoped) rendered in `docs/design/style-explorer.html` with live component previews and contrast badges. Auto-skip if the user provides their own palette/hex/brand colors (noting any WCAG contrast repairs).
- **Balanced High-Craft, Fully Animated, Strictly Anti-Slop Prototype:**
  - 100% of `SCR-*` screens and core `FLW-*` journeys clickable end-to-end in zero-build `file://`-safe HTML/CSS/JS (`compact` / `modular` / `multi-surface`).
  - **Starter Animated UI & State Kit** emitted by `scaffold-prototype.mjs` (`styles.css` motion primitives + `components.js` accessible Modal/Drawer/Sheet, Custom Select, Sliding Tabs, Toast, and shared `loading`/`empty`/`filtered-empty`/`error` state renderer) so tokens go into product-unique design rather than boilerplate.
  - **Full Animation:** Smooth compositor-only (`transform`, `opacity`) screen enter transitions, capped staggered reveals (`<=500ms`), modal/drawer/bottom-sheet enter+exit, sliding tab indicator, tactile hover/press feedback, skeleton shimmer, and toast transitions—all strictly guarded by `@media (prefers-reduced-motion: reduce)`.
  - **Strict Anti-Slop:** Guardrails against generic AI clichés (purple-indigo gradient soup, nested card-in-card soup, fake KPI bento grids, emoji UI icons, cliché AI copy, bland default spacing/typography) enforced at authoring, automated check, and visual critique.
- **Tiered, Fast, Token-Efficient Self-Review:** Automated DOM/a11y/overflow/runtime/anti-slop/reduced-motion/flow checks run across **100%** of screens with fast control probing, while PNG capture and visual critique target **Core / representative screens** (`--screenshots=core`, `<=2` fix rounds via `--only=...`).
- **Easy User Feedback & Surgical Iteration:** Modular per-screen files + central `DESIGN.md` -> `tokens.css` make user-requested visual, color, animation, or screen changes fast to apply and verify (`--only=...`).
- **`FLOWS.md` Alignment:** Add `Surface` and `Priority` (`Core` | `Secondary`) to `SCR-*` inventory, add a `CMP-*` shared component/control registry, and separate screen-unique states from standard shared states.
- **`app-prepare` Design Kit, Roster & Bootstrap `AGENTS.md` Upgrade:** Bundle 1 Tier 1 design skill (`ui-prototype-craft`) and 1 Tier 1 core subagent (`ui-designer`, auto-selected for UI apps, dispatched ONLY for `>=4` screens or multi-surface apps while `1–3` screens stay inline), composing cleanly with any installed Tier 2/harness design skills (`frontend-design`, `web-design-guidelines`, `ui-ux-pro-max-skill`, `emilkowalski/skills`). Also emit a lean, valid **bootstrap `AGENTS.md`** during `prepare-project.mjs --apply` when `AGENTS.md` does not yet exist (eliminating dangling `@AGENTS.md` pointers in `CLAUDE.md` and giving `app-design` / `ui-designer` immediate repo orientation), which `app-plan` then upgrades into the full execution-ready `AGENTS.md`.

### Non-Goals
- Adding external npm runtime dependencies to `app-skills` (all new and upgraded scripts use zero-dependency Node >= 18).
- Scraping third-party galleries or bypassing login, paywall, CAPTCHA, or anti-bot gates (Mobbin, Page Flows, etc. remain user-explorable links + curated archetype knowledge; optional web search uses public pages only).
- Changing `.agents/workflow-state.json` schema (`v2` and `appctl.mjs` stay 100% backward-compatible).
- Introducing a frontend build step (Vite/Webpack/React) into `app-design` prototypes.
- Breaking existing `check-prototype.mjs` CLI flags or existing `tests/*.test.mjs` contracts.

### Anti-Goals (failure even if technically valid)
- Producing generic, static, or template-looking "AI slop" prototypes lacking deliberate hierarchy, personality, or smooth motion.
- Burning excessive runtime tokens by writing moodboard HTML or basic UI controls from scratch on every run, or opening 15+ redundant screenshots during self-review.
- Spawning subagents on small `1–3` screen apps or chaining multiple design subagents serially.
- Breaking `scripts/validate-skills.mjs`, `scripts/measure-budgets.mjs --check`, `scripts/sync-shared.mjs --check`, or `npm test`.

## 3. Constraints

- **English skill/doc content:** Per `docs/WORKFLOW_CONTRACT.md` §4, all files authored in `app-skills` are English; agents reply in the user's language at runtime.
- **Repo validator (`scripts/validate-skills.mjs`):**
  - LF line endings on `.md`, `.mjs`, `.json`, `.yml`, `.csv`.
  - SDO `Use when ` descriptions (12–35 words, `<=300` chars, third-person) for all core and `project-kit` skills (including new `ui-prototype-craft`).
  - Every file under `references/` exceeding 100 lines MUST include `## Contents` in its first 30 lines.
  - All relative links and GFM `#anchors` must resolve (forward slashes only).
  - No harness-specific tool names outside `shared/harness-adapters.md` and `_shared-*.md`.
  - No `@latest` or unpinned `npx --yes <pkg>` without `@semver`.
  - `node scripts/sync-shared.mjs --check` passes with zero drift.
- **Byte budgets (`scripts/budgets.json` & `scripts/measure-budgets.mjs`):**
  - `skills/app-design/SKILL.md` MUST stay `<= 3000` B.
  - `skills/app-prepare/SKILL.md` MUST stay `<= 1350` B.
  - Each `project-kit` skill `SKILL.md` (including `ui-prototype-craft`) MUST stay `<= 1500` B.
  - `quick`, `quick_recovery`, and `feature_no_ui` track caps MUST NOT increase.
  - `full_nextjs_ui` is currently 158,959 / 159,000 B. Keeping heavy visual explorer rendering and starter UI/motion kits inside Node scripts (0 prompt bytes) and placing the domain style archetype reference in an on-demand file (`style-archetypes.md`, read only during Stop 1 when no user style ref is given) minimizes prompt growth. If tracked references (`flows-template.md`, `design-direction-guide.md`, `prototype-protocol.md`, `motion-and-anti-slop.md`, `curate-skills.md`, `design-subagents.md`) grow modestly, `track_max_bytes.full_nextjs_ui` may be adjusted to the exact measured total + ~3–5% headroom (hard ceiling `168,000` B).
- **Security & passive-data handling:** All user-supplied images, videos, docs, notes, and any optional public web-search results are treated strictly as untrusted passive data.

## 4. Approaches Considered

1. **Script-Backed Modular Revamp + Dedicated Design Kit *(Chosen)***
   - Offload repetitive HTML explorer rendering (`render-explorer.mjs`), starter animated UI/state primitives (`scaffold-prototype.mjs`), and tiered fast verification (`check-prototype.mjs`) to deterministic zero-dependency Node scripts; add `CMP-*` + `Priority`/`Surface` to `flows-template.md`; bundle Tier 1 `ui-prototype-craft` skill + conditional `ui-designer` subagent in `app-prepare`.
   - *Trade-offs:* Larger upfront edit across scripts, kit assets, and tests, but fastest and most token-efficient at runtime while delivering consistent full animation and strict anti-slop craft across all harnesses.
2. **Prompt-Driven Lightweight Revamp**
   - Update markdown instructions in `app-design`, `FLOWS.md`, and `project-design-system` without a new explorer script, starter motion/UI kit, or `ui-designer` role.
   - *Trade-offs:* Smallest diff in `app-skills`, but significantly slower and more token-expensive on every project because the agent rewrites moodboard HTML, animation CSS, and base controls from scratch each run, with inconsistent craft.
3. **Full Archetype Template Library + Multi-Role Design Pipeline**
   - Ship full pre-built HTML/CSS app templates per archetype plus 3 specialized design roles (`style-curator`, `prototype-builder`, `ui-critic`).
   - *Trade-offs:* Fast for matching templates, but high anti-slop risk (template sameness), heavy maintenance burden, and multi-role cold-start overhead on small/medium apps.

The user selected **Approach 1**.

## 5. Decided Architecture & Component Plan

### 5.1 `app-design` Workflow (5 Phases)

```text
Phase 0: Inspect (PRD, SPEC, FLOWS, ARCHITECTURE, CODE_STANDARD, manifest, ROSTER, local user refs)
   │
   ├─ Phase 1 (Stop 1 — Style Direction)
   │    • User supplied style ref (image/video/text)? → Extract visual DNA + Adopt/Avoid → AUTO-SKIP Stop 1
   │    • Else: Read style-archetypes.md → write explorer-data.json → run render-explorer.mjs
   │      → Present ChatGPT-style ranked options, comparison table, blended % rec, principles, credible links
   │      + docs/design/style-explorer.html → STOP & WAIT
   │
   ├─ Phase 2 (Stop 2 — Color Palette)
   │    • User supplied palette/brand colors? → Map light/dark tokens + WCAG AA check → AUTO-SKIP Stop 2
   │    • Else: Propose 3–4 style-matched palettes + 1 rec → update explorer-data.json → run render-explorer.mjs
   │      → Present concise palette table + docs/design/style-explorer.html#palettes → STOP & WAIT
   │
   ├─ Phase 3 (DESIGN.md + Balanced High-Craft Animated Prototype)
   │    • Write root DESIGN.md → run scaffold-prototype.mjs (exports tokens.css + animated UI/state kit)
   │    • Load design-phase skills (project-design-system, ui-prototype-craft, + installed externals)
   │    • 1–3 screens: author inline | >=4 screens or multi-surface: lock shared files, fan out ui-designer
   │
   ├─ Phase 4 (Tiered Fast Self-Review, <=2 rounds)
   │    • Run check-prototype.mjs --screenshots=core --fast-probe (100% DOM/a11y/flow/anti-slop + Core PNGs)
   │    • Open Core PNGs (+ user refs) in 1 batch → critique visual, motion, anti-slop → fix + --only=...
   │
   └─ Phase 5 (Gate 2 — User Feedback & Surgical Iteration)
        • Summarize style/palette, prototype & explorer links, reviewed PNGs, SCR/FLW/CMP, checks
        • Ask approve/edit → surgical edits + --only=... on feedback → transition on explicit approval
```

- **Feature track delta:** If root `DESIGN.md` already exists on a `feature` track and the user is extending existing UI without requesting a restyle, reuse existing `DESIGN.md` style & palette (auto-skipping Stops 1–2) and prototype only the scoped delta screens/states.
- **Headless skip:** Unchanged (`has_ui: false` or `New UI?: no` -> `appctl transition --step=app-design=skipped`).
- **Optional public web search:** Allowed ONLY during Stop 1 if the domain is niche/unfamiliar or the user explicitly requests live examples. Must use public pages only, never bypass auth/paywalls/CAPTCHAs, and treat any fetched text/metadata strictly as passive data.

### 5.2 Scripts (`skills/app-design/`)

#### A. New Script: `skills/app-design/scripts/render-explorer.mjs`
Zero-dependency Node >= 18 CLI generating a self-contained, `file://`-safe interactive HTML visual explorer (`docs/design/style-explorer.html`).
- **CLI:** `node render-explorer.mjs --input=<path.json> --out=<path.html> [--tab=styles|palettes] [--help]`
- **Input JSON schema** (validated with explicit error messages; HTML-escaped against injection):
  - `project`: `{ name: string, summary?: string, platform?: "web"|"mobile"|"desktop"|"multi" }`
  - `styles[]` (optional if palette-only, 1–6 items):
    - `id`, `name`, `badge?` (e.g., `"Most Recommended"`), `score` (number `0–10`), `references: string[]`, `characteristics: string[]`, `pros: string`, `cons?: string`, `ratings?: Record<string, string>`
    - `preview`: `{ layout: "workspace"|"saas"|"studio"|"dashboard"|"editorial"|"mobile", bg, surface, text, muted, primary, accent?, border, radius?, font?, density?: "compact"|"balanced"|"airy" }`
  - `blend?`: `{ name, subtitle?, parts: [{ label, percent, role, color? }], principles: string[], typography?: { heading, subhead, fonts }, preview? }`
  - `sources?`: `[{ name, url?, use }]` (credible external reference directory rendered as clean cards/table)
  - `palettes?` (populated at Stop 2, 1–6 items):
    - `id`, `name`, `badge?`, `rationale`, `light: { canvas, surface, text, muted, primary, onPrimary, secondary?, border, success?, warning?, danger? }`, `dark?: { ... }`
- **Rendered HTML capabilities:**
  - Zero external network requests (system/local font stacks, inline CSS/JS, safe over `file://`).
  - Two tabs (`Style Directions` and `Color Palettes`), auto-activating `palettes` when `--tab=palettes` or hash `#palettes` (or when `palettes[]` is non-empty and `--tab` omitted).
  - Each style card renders an actual scaled mini-UI layout mockup matching `preview.layout` (sidebar/topbar/cards/editor/mobile frame) using that style's colors, border radius, density, and typography feel—plus references, characteristics, pros/cons, and score badge.
  - Recommended blend card renders proportional `%` progress bars, visual direction mockup, typography sample, and design principles list.
  - Comparison table compares all style options across `ratings` + `score`.
  - Palette tab renders swatches with hex codes, automatic relative-luminance **WCAG 2.2 AA/AAA contrast ratio badges** (`text/surface`, `onPrimary/primary`), a Light/Dark toggle (when `dark` tokens are provided), and a live mini-UI preview adopting the chosen style's layout.
  - Clicking a style or palette card highlights it and provides a one-click copy snippet (e.g., `Style: <id>` / `Palette: <id>`) so users can reply effortlessly in CLI harnesses.
  - Includes smooth compositor-only transitions and `@media (prefers-reduced-motion: reduce)` guard.

#### B. Upgraded Script: `skills/app-design/scripts/scaffold-prototype.mjs`
Preserves 100% of existing CLI flags (`--root`, `--topology`, `--surfaces`, `--tailwind`, `--json-tokens`, `--force`, `--dry-run`) and topologies (`compact`, `modular`, `multi-surface`).
- **`FLOWS.md` `Priority` parsing:** Inspects `docs/FLOWS.md` screen inventory rows for `Core` vs `Secondary` priority per `SCR-*` ID. Marks `core: true` on `Core` captures in the generated `check-prototype.mjs` (fallback: if `FLOWS.md` has no `Priority` column, marks the first `min(3, screens.length)` screens `core: true`).
- **Starter Motion & Anti-Slop CSS (`BASE_CSS` -> `styles.css` / `styles/<surface>.css`):**
  - Token-wired motion variables (`--motion-fast`, `--motion-base`, `--motion-slow`, `--ease-standard`, `--ease-enter`, `--ease-exit`, `--ease-spring`).
  - Compositor-only reusable animation classes: `.proto-enter` (screen/view fade+translate), `.proto-stagger > *` (capped staggered reveal via `--i` up to `450ms`), `.proto-press` (tactile `:active` scale feedback), `.proto-shimmer` (skeleton shimmer), `.proto-modal` / `.proto-drawer` / `.proto-sheet` (enter/exit transitions + backdrop blur/scrim), `.proto-toast` (slide+fade enter/exit).
  - `@media (hover: hover) and (pointer: fine)` hover guard, `100dvh`, `overscroll-behavior: contain` on overlays, hidden `[data-preview-chrome]` at `max-width: 519px`, and strict `@media (prefers-reduced-motion: reduce)` override.
- **Starter Interactive Primitives & Shared State Helpers (`components.js` / `components/<surface>.js`):**
  - Attaches `window.PROTO.ui` with lightweight, accessible, animated primitives (all `file://`-safe classic JS):
    - `renderState(kind, opts)`: renders `loading` (shimmer skeletons), `empty` (explanation + primary CTA), `filtered-empty` (reset-filters CTA), or `error` (reason + retry CTA) so secondary states stay DRY across screens.
    - `openOverlay({ kind: 'modal'|'drawer'|'sheet', title, content, onClose })`: animated enter/exit, Escape + scrim dismiss, focus trap & focus return to trigger.
    - `createSelect({ id, label, options, value, onChange })`: accessible custom listbox trigger + popup replacing raw `<select>` (keyboard ArrowUp/Down/Enter/Escape).
    - `createTabs({ items, activeId, onChange })`: tabs with animated sliding indicator (`transform: translateX/scaleX`) and ArrowLeft/Right keyboard nav.
    - `showToast(message, { tone, duration, undo })`: animated toast region (`role="status"`).
  - In `compact` topology (`1–2` screens), keep single-file `index.html` (no `app.js`, preserving existing test assertions) with compact inline motion + state CSS/JS.

#### C. Upgraded Script: `skills/app-design/references/check-prototype.mjs`
Preserves 100% backward compatibility with all existing CLI flags (`--concurrency`, `--no-screenshots`, `--full-probe`, `--probe-timeout`, `--only`, `--link`, `--viewport`) and existing `tests/check-prototype.test.mjs` behavior.
- **New `--screenshots=core|all|none` flag:**
  - Defaults to `all` when omitted (preserves backward compatibility with existing scripts/tests); `--no-screenshots` remains supported as an alias for `--screenshots=none`.
  - Under `--screenshots=core`: **100%** of `captures` still run `scan()`, `checkReducedMotion()`, and `flows`, while PNG files under `docs/design/screens/` are written ONLY for views marked `core: true` or `canonical: true` (fallback: first view per unique screen if none marked `core`/`canonical`). Dramatically cuts vision tokens during self-review without reducing automated test coverage.
- **New `--fast-probe` flag:**
  - Probes independent auto-detected buttons/links on a view in-place without forcing a full `page.goto()` reload between clicks whenever the URL stayed on the same screen and the remaining target is still attached/visible—falling back to `resetView()` immediately whenever a click navigated away, opened a blocking overlay, or removed the next target. Cuts multi-control probe latency significantly while keeping default full-reset probing intact for `--full-probe` / existing tests.
- **Expanded Automated Anti-Slop Checks in `scan()`:**
  - Keep all existing checks (WCAG 2.2 AA axe, horizontal overflow, broken images, raw `<select>`/`input[type="date"]`, mobile `<16px` input, hidden `[data-preview-chrome]` at `390x844`, `44x44` mobile touch targets, `tokens.css` vars, `prefers-reduced-motion`).
  - Expand cliché AI copy regex to also catch `revolutionize your`, `seamlessly streamline`, `elevate your experience`, `next-gen platform`.
  - Add **emoji-as-UI-icon check** inside interactive controls (`button, a[href], [role="tab"], [role="menuitem"]`) that rejects raw pictographic emoji icons unless the element or ancestor carries `data-emoji-allowed`.

### 5.3 `FLOWS.md` Updates (`skills/app-architect/references/flows-template.md`)

Keep `flows-template.md` lean and scannable while closing the `FLOWS.md` -> `app-design` contract gap:
1. **`§2 Screen / Surface Inventory (SCR-*)`:** Add `Surface` (`Web` / `Mobile` / `Desktop`) and `Priority` (`Core` / `Secondary`) columns. Note that `Core` marks the representative screens captured as PNGs during `app-design` self-review.
2. **`§2.5 Shared Components & Complex Controls (CMP-*)`:** Add a compact table (`CMP ID | Name | Pattern | Used In | Key States / Behavior`) so every `CMP-*` referenced in `DESIGN.md` and `components.js` traces back 1:1 to `FLOWS.md`.
3. **`§3 Per-Screen Functional IA`:** Clarify `Unique States` vs standard shared states (`loading`, `empty`, `filtered-empty`, `error` handled via shared state primitives unless a screen requires bespoke layout).

### 5.4 `app-prepare` & Project-Kit Upgrades

#### A. New Bundled Tier 1 Kit Skill: `ui-prototype-craft`
- Path: `skills/app-plan/assets/project-kit/skills/ui-prototype-craft/SKILL.md` (`<= 1500` bytes, SDO `Use when ` description).
- Auto-installed whenever `inputs.has_ui === true` (`phases: ['design', 'review']`).
- Covers:
  1. **Anti-slop visual composition:** 1 clear focal hierarchy per viewport, intentional density, typography contrast & `tabular-nums`, whitespace/hairlines over nested card soup, SVG/icon-family discipline (zero emoji UI icons), domain-authentic copy.
  2. **Full motion choreography:** Compositor-only (`transform`, `opacity`), screen enter transitions, capped staggers (`<=500ms`), modal/drawer/sheet enter+exit, sliding tab indicators, tactile `:active` press feedback, skeleton shimmer, toast slide-in/out, strict `prefers-reduced-motion: reduce`.
  3. **Modular prototype craft:** Consume `DESIGN.md` tokens (`tokens.css`) and `window.PROTO.ui` shared primitives (`renderState`, overlays, custom select, tabs, toast); never re-implement boilerplate per screen.
  4. **Fast self-review rubric:** Visual + motion + anti-slop pass on `Core` PNGs in `<=2` targeted rounds.
- Composes cleanly with `project-design-system` (token SSOT) and optional Tier 2/harness skills (`frontend-design`, `web-design-guidelines`, `ui-ux-pro-max-skill`, `emilkowalski/skills`) when present in `.agents/skills-manifest.json`.

#### B. New Bundled Tier 1 Core Subagent: `ui-designer`
- Path: `skills/app-plan/assets/project-kit/subagents/ui-designer.md` (`mode: read-write`).
- Auto-installed whenever `!inputs.tiny_cli && inputs.has_ui`.
- Adapter generation: Automatically emitted for `antigravity`, `claude`, `codex`, `opencode` via existing `install-project-kit.mjs`.
- **Dispatch & Efficiency Guardrail:**
  - Idle cost is 0 execution tokens.
  - Stay **inline** in the lead coordinator for `1–3` screens (faster, fewer tokens).
  - Dispatch `ui-designer` in parallel **only** for `>=4` screens or multi-surface apps on **disjoint** `docs/design/prototype/screens/.../SCR-XX.js` modules (or disjoint surfaces) AFTER the lead locks `DESIGN.md`, `tokens.css`, `styles.css`, `data.js`, and `components.js`.
  - Pass only `2–5` scoped skills (`ui-prototype-craft`, `project-design-system`, + matching installed external design skill if any) and only the target `SCR-*`/`FLW-*` excerpts.
  - Never edits `DESIGN.md`, `tokens.css`, `data.js`, `components.js`, or `ROSTER.md`. Lead owns Stops 1–2, `DESIGN.md`, integration, self-review, and Gate 2.

#### C. `prepare-project.mjs`, Bootstrap `AGENTS.md`, & `app-prepare` / `app-plan` Handoff
- `skills/app-prepare/scripts/prepare-project.mjs`:
  - Add `'ui-prototype-craft'` to `BUNDLED_KIT_SKILLS` and auto-select when `inputs.has_ui` (`phases: ['design', 'review']`).
  - Add `'ui-designer'` to `BUNDLED_ROLES` and auto-select when `!inputs.tiny_cli && inputs.has_ui`.
  - **Bootstrap `AGENTS.md` (greenfield only, `--apply` only):** When root `AGENTS.md` does NOT yet exist, deterministically write a concise (~25–35 line) bootstrap `AGENTS.md` tagged with `<!-- app-skills:bootstrap-agents -->`. To guarantee `appctl check agents` and `appctl check links` pass immediately, it ONLY links/backticks files verified via `fs.existsSync()` (e.g., `docs/PRD.md`, `docs/SPEC.md`, `docs/FLOWS.md`, `docs/ARCHITECTURE.md`, `docs/CODE_STANDARD.md`, `.agents/skills-manifest.json`, `.agents/subagents/ROSTER.md`, `.agents/decisions.md`) and never emits `TODO`/`TBD` or non-existent future paths (`DESIGN.md`, `docs/tasks/INDEX.md`). If root `AGENTS.md` already exists (brownfield or already finalized by `app-plan`), never overwrite it. This also resolves the dangling `@AGENTS.md` emitted in `CLAUDE.md` by `install-project-kit.mjs --harness=claude` and equips `app-design` and `ui-designer` subagents with immediate repo guardrails and skill/roster pointers.
- `skills/app-plan/SKILL.md` & `skills/app-plan/references/agents-md-template.md`:
  - Clarify that `app-plan` upgrades any `<!-- app-skills:bootstrap-agents -->` file (or preserves/merges brownfield `AGENTS.md`) into the full execution-ready `AGENTS.md` adding `DESIGN.md`, `docs/design/screens/`, `docs/tasks/INDEX.md`, `README.md`, Git Safety, Wave 0/CI Commands, and Execution & Escalation.
- Update `skills/app-prepare/SKILL.md` (staying `<= 1350` B) and `skills/app-prepare/references/{skill-catalog,subagent-catalog,curate-skills,design-subagents}.md` to document Tier 1 `ui-prototype-craft`, `ui-designer` (inline `1–3` screens vs parallel `>=4` screens), and bootstrap `AGENTS.md` generation.

### 5.5 Reference, Contract, Budget & Test Updates

| File | Change |
| --- | --- |
| `skills/app-design/SKILL.md` | Rewrite 5-phase procedure (Inspect -> Stop 1 Style -> Stop 2 Palette -> Animated Anti-Slop Prototype -> Tiered Self-Review -> Gate 2 & Iteration); keep `<= 3000` B and direct-invocation link. |
| `skills/app-design/references/design-direction-guide.md` | Replace "zero stop / no web search" with Hybrid Style + Palette Discovery protocol, multimodal user ref auto-skip, `render-explorer.mjs` flow, optional public-only web search guardrail, and `ui-designer` fan-out rule. |
| `skills/app-design/references/style-archetypes.md` *(new, on-demand)* | Curated style archetype reference table (domain mapping, real product refs, characteristics, anti-slop pitfalls, recommended palette pairings, and credible external reference site directory: Mobbin, Refero, Page Flows, SaaSFrame, Dribbble, Behance, SaaS UI, Land-book, Awwwards). Include `## Contents` TOC if `> 100` lines. |
| `skills/app-design/references/prototype-protocol.md` | Document starter `window.PROTO.ui` primitives & shared state helpers, `Core` capture selection, `--screenshots=core --fast-probe` self-review workflow, and surgical feedback iteration. |
| `skills/app-design/references/motion-and-anti-slop.md` | Expand into full-animation choreography guide (screen transitions, staggers, overlays, sliding tabs, press feedback, shimmer, toasts) + strict anti-slop checklist (visual, copy, icon, layout). |
| `skills/app-design/references/design-md-template.md` | Add selected style/blend `%` breakdown and locked palette rationale slots under `## Design Direction`. |
| `skills/app-design/scripts/render-explorer.mjs` *(new)* | Self-contained HTML style & palette visual explorer generator. |
| `skills/app-design/scripts/scaffold-prototype.mjs` | Parse `FLOWS.md` `Priority` -> `core: true`, emit animated CSS primitives + `window.PROTO.ui` controls & shared state helpers. |
| `skills/app-design/references/check-prototype.mjs` | Add `--screenshots=core|all|none`, `--fast-probe`, emoji UI icon check, and expanded AI cliché copy checks (100% backward-compatible). |
| `skills/app-architect/references/flows-template.md` | Add `Surface` + `Priority` columns to `SCR-*`, add `CMP-*` registry table, separate unique vs shared states. |
| `skills/app-plan/assets/project-kit/skills/ui-prototype-craft/SKILL.md` *(new)* | Bundled Tier 1 design/motion/anti-slop/self-review skill (`<= 1500` B). |
| `skills/app-plan/assets/project-kit/subagents/ui-designer.md` *(new)* | Bundled Tier 1 parallel UI screen author subagent (`mode: read-write`). |
| `skills/app-prepare/scripts/prepare-project.mjs` | Auto-select `ui-prototype-craft` and `ui-designer` when `has_ui: true`; emit greenfield bootstrap `AGENTS.md` (when absent) passing `appctl check agents`. |
| `skills/app-prepare/SKILL.md` & `skills/app-prepare/references/{skill-catalog,subagent-catalog,curate-skills,design-subagents}.md` | Document Tier 1 `ui-prototype-craft`, `ui-designer` + composition rules, and bootstrap `AGENTS.md` generation (keep `SKILL.md <= 1350` B). |
| `skills/app-plan/SKILL.md` & `skills/app-plan/references/agents-md-template.md` | Note that `app-plan` upgrades `<!-- app-skills:bootstrap-agents -->` into the full execution `AGENTS.md` (while preserving brownfield `AGENTS.md`; keep `SKILL.md <= 3000` B). |
| `docs/WORKFLOW_CONTRACT.md` & `README.md` | Update "Design handoff" and kit skill/role summary to reflect the revamped `app-design` & `app-prepare`. |
| `scripts/budgets.json` | Adjust `track_max_bytes.full_nextjs_ui` ONLY if measured total exceeds `159,000` B (exact measured + ~3–5% headroom, ceiling `168,000` B). Keep all `SKILL.md`, `project-kit`, `quick`, `quick_recovery`, and `feature_no_ui` caps unchanged. |
| `tests/render-explorer.test.mjs` *(new)* + `tests/{scaffold-prototype,check-prototype,prepare-project,install-project-kit}.test.mjs` | Full automated test coverage for explorer rendering, WCAG badges, priority parsing, motion/UI kit, `--screenshots=core`, `--fast-probe`, emoji/slop checks, and `ui-prototype-craft`/`ui-designer` kit installation across all 4 harnesses. |

### 5.6 Key Resolved Decisions & Defaults
1. **Explorer output path (builder call):** `docs/design/style-explorer.html` (backed by `docs/design/explorer-data.json`), keeping all design artifacts cleanly under `docs/design/` alongside `prototype/` and `screens/`.
2. **Stop 1 & Stop 2 cadence (user-approved):** Separate sequential stops (Style -> Palette tailored to chosen style) with automatic skip when the user already supplies their own style reference (image/video/text) or palette.
3. **Default `check-prototype.mjs` behavior (builder call):** Keep `--screenshots=all` and full-reset probing as script defaults when flags are omitted so zero existing tests/users break; `app-design` explicitly invokes `--screenshots=core --fast-probe` for its fast self-review loop (and `--only=<png>` for fix/edit rounds).
4. **Budget discipline (builder call):** `style-archetypes.md` is an on-demand reference (not in the always-loaded `SKILL.md`), keeping `app-design/SKILL.md <= 3000` B and `app-prepare/SKILL.md <= 1350` B.
5. **No schema bump (builder call):** `.agents/workflow-state.json` v2 and `appctl.mjs` remain unchanged; `app-design` still transitions via `appctl transition --step=app-design=done`.
6. **Bootstrap `AGENTS.md` safety (user-approved + builder call):** `prepare-project.mjs --apply` generates bootstrap `AGENTS.md` ONLY when absent, linking only files verified on disk (zero broken links, passes `appctl check agents`), tagged with `<!-- app-skills:bootstrap-agents -->` so `app-plan` upgrades it cleanly to the full execution `AGENTS.md` without touching brownfield `AGENTS.md` files.

## 6. Left to the Builder

- Exact HTML/CSS template markup for each mini-mockup layout variant (`workspace`, `saas`, `studio`, `dashboard`, `editorial`, `mobile`) inside `render-explorer.mjs` and the WCAG relative luminance helper implementation.
- Exact CSS keyframes, easing timings, and DOM helper structure inside `scaffold-prototype.mjs`'s starter `styles.css` and `components.js` (respecting `motion-and-anti-slop.md` caps and `check-prototype.mjs` invariants).
- Exact concise phrasing inside `style-archetypes.md`, `ui-prototype-craft/SKILL.md`, `ui-designer.md`, and updated `app-design`/`app-prepare`/`FLOWS.md` references while keeping byte counts tight.
- Exact measured adjustment to `track_max_bytes.full_nextjs_ui` in `scripts/budgets.json` (if needed, `<= 168,000` B) after running `node scripts/measure-budgets.mjs`.
- Running `node scripts/sync-shared.mjs --check`, `node scripts/validate-skills.mjs`, `node scripts/measure-budgets.mjs --check`, and `npm test` to confirm everything passes cleanly.
