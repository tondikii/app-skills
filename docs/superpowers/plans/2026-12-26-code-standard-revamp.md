# Code Standard Revamp Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the 5 compressed `code-standard-*.md` reference files in `skills/app-architect/references/` with 9 modular, cross-stack, RFC-2119 files that emit a standalone `docs/CODE_STANDARD.md` in greenfield target apps, while keeping all repo validators, budgets, and tests passing.

**Architecture:** Modular per-layer references (`guide`, `template`, `frontend`, `mobile`, `backend`, `database`, `testing`, `enforcement`, `extra-runtimes`) so agents load only active surfaces. `docs/ARCHITECTURE.md` stays SSOT for `§2 Tech Stack`, `§6 Folder Structure`, `§7 Import Boundaries`, and `§11 Testing & Wave 0 Quality Gates`; `code-standard-template.md` holds the single authoritative file-size cap table and links to those sections instead of duplicating them. `appctl.mjs`, `state-schema.md`, and `evals/grade-project.mjs` remain unchanged for v2 backward compatibility.

**Tech Stack:** Markdown (LF, GFM), Node.js >= 18 validation scripts (`scripts/validate-skills.mjs`, `scripts/measure-budgets.mjs`, `scripts/sync-shared.mjs`, `node --test`). No new npm dependencies.

**Spec:** [docs/superpowers/specs/2026-12-26-code-standard-revamp-design.md](../specs/2026-12-26-code-standard-revamp-design.md)

## Global Constraints

- All files authored in `app-skills` and emitted `docs/CODE_STANDARD.md` templates MUST be written in English (`docs/WORKFLOW_CONTRACT.md` §4).
- All `.md`, `.mjs`, `.json`, `.yml`, `.csv` files MUST use LF line endings (no CRLF).
- Every `.md` file under `skills/*/references/` exceeding **100 lines** MUST contain a `## Contents` heading within lines 1–30.
- All relative links and GFM `#anchors` MUST resolve using forward slashes; zero Windows backslashes.
- Zero `@latest` tags and zero unpinned `npx --yes <pkg>` (must include `@<semver>`) in any `skills/` markdown file.
- Zero harness-specific tool names (`ask_question`, `AskUserQuestion`, `request_user_input`, `default_mode_request_user_input`, `invoke_subagent`, `update_steps`, `TodoWrite`, `update_plan`, `todowrite`, `view_image`) outside `shared/harness-adapters.md` and `_shared-*.md`.
- RFC-2119 keywords (`MUST`, `MUST NOT`, `SHOULD`, `MAY`) with `[enforced]` (machine-checked) vs `[review]` (human/reviewer judgment) tags on rules.
- `skills/app-architect/SKILL.md` MUST stay `<= 3000` bytes (currently `2857` B — 143 B headroom).
- `skills/app-plan/assets/project-kit/skills/app-review/SKILL.md` MUST stay `<= 1500` bytes; do not alter its frontmatter.
- `track_max_bytes.full_nextjs_ui` ceiling is **`175000` B** (baseline without the 4 replaced `code-standard-*` files is `104802 - 12150 = 92652` B). Keep the 7 `full_nextjs_ui` code-standard files (`guide`, `template`, `frontend`, `backend`, `database`, `testing`, `enforcement`) at `<= 73900` B combined (~3–13 KB each) so `measured * 1.05 <= 175000` B.
- Leave `quick`, `quick_recovery`, `feature_no_ui`, and all `SKILL.md` / `shared` byte caps untouched in `scripts/budgets.json`.
- Authoritative file-size cap table lives **only** in `code-standard-template.md`; layer modules note only layer-specific overrides (e.g., private subcomponent `<30` lines, hook extraction `>30` lines or `>3` hooks).
- Do NOT modify: `skills/app-workflow/scripts/appctl.mjs`, `skills/app-workflow/references/state-schema.md`, `evals/grade-project.mjs`, `bench/`, `security-and-privacy.md`, `domain-edge-cases.md`, `platform-checklists.md`, `git-safety.md`.
- Do NOT duplicate security/privacy/threat-model/zero-downtime migration/AI-cap details (`security-and-privacy.md`), PWA/email/billing (`domain-edge-cases.md`), SEO/i18n/RTL/mobile store (`platform-checklists.md`), or git safety (`git-safety.md`); link to them instead.

## Review Focus

1. **`validate-skills.mjs` triple-backtick regex vs 4-backtick template fences:** `scripts/validate-skills.mjs` strips fences with non-greedy `` /```[\s\S]*?```/g `` before checking links. A ```` ````markdown ```` block in `code-standard-template.md` containing inner ```` ```ts ```` blocks will close early and expose target-app links (`docs/ARCHITECTURE.md#2-tech-stack`) as broken relative links. -> Verified in Task 1 Step 3 and Task 6 `npm run validate`.
2. **`app-architect/SKILL.md` 143-byte headroom + validator guards:** `SKILL.md` must stay `<= 3000` B, retain `state-schema.md#direct-invocation`, and avoid obsolete interview phrases. -> Verified in Task 5 Step 5.
3. **`appctl check agents` backticked-path check on brownfield apps:** `appctl.mjs check agents` fails if a backticked path matches `pathRe` and does not exist on disk. `agents-md-template.md` must use markdown links or conditional wording for `docs/CODE_STANDARD.md` so brownfield projects keep their existing doc without failing `check agents`. -> Verified in Task 5 Step 3 & Step 5.
4. **Duplicate file-size cap table drift:** Putting a second full cap table in `frontend`, `mobile`, `backend`, `database`, or `testing` violates the SSOT rule (Spec §5.3.9). -> Verified in Task 6 Step 3.
5. **Unpinned tooling / `@latest` / harness leaks in copyable enforcement snippets:** CI, ESLint, Ruff, Go, Dart, and secret-scanning snippets must pin tool/action versions (or 40-char commit SHA) and avoid `@latest` or unpinned `npx --yes`. -> Verified in Task 4 Step 3 and Task 6 `npm run validate`.

## File Map

| Action | Path | Responsibility |
| --- | --- | --- |
| Rewrite | `skills/app-architect/references/code-standard-guide.md` | 6-step workflow, layer trigger table, brownfield rule, editing rules |
| Create | `skills/app-architect/references/code-standard-template.md` | Standalone `docs/CODE_STANDARD.md` template, SSOT links, master file-size cap table |
| Create | `skills/app-architect/references/code-standard-frontend.md` | Web SPA/MPA/fullstack UI rules + stack-adaptable TS/JSX snippets |
| Create | `skills/app-architect/references/code-standard-mobile.md` | RN/Expo & Flutter rules + adaptable snippets |
| Create | `skills/app-architect/references/code-standard-backend.md` | API/server-layer/async rules + `Result<T>` / slice snippets |
| Create | `skills/app-architect/references/code-standard-database.md` | Relational SQL (+ NoSQL/SQLite notes) rules |
| Create | `skills/app-architect/references/code-standard-testing.md` | Unit, integration, contract, factory, E2E rules |
| Create | `skills/app-architect/references/code-standard-extra-runtimes.md` | Conditional Desktop, CLI, AI/LLM rules |
| Rewrite | `skills/app-architect/references/code-standard-enforcement.md` | Enforcement matrix, JS/TS/Py/Go/Dart guards, CI stages, fixture proof |
| Delete | `skills/app-architect/references/code-standard-roles.md` | Superseded by template + layer modules |
| Delete | `skills/app-architect/references/code-standard-patterns.md` | Superseded by `frontend` + `backend` + `database` |
| Delete | `skills/app-architect/references/code-standard-runtimes.md` | Superseded by layer modules + `extra-runtimes` |
| Modify | `skills/app-architect/SKILL.md`, `architecture-template.md`, `folder-patterns.md`, `tech-stack-guide.md` | Emit & link `docs/CODE_STANDARD.md`; update moved links |
| Modify | `skills/app-plan/SKILL.md`, `agents-md-template.md`, `ci-templates.md`, `readme-template.md`, `project-kit/skills/app-review/SKILL.md` | Link `docs/CODE_STANDARD.md` + align conditional DB CI note |
| Modify | `README.md`, `docs/WORKFLOW_CONTRACT.md` | Reflect standalone `docs/CODE_STANDARD.md` handoff |
| Modify | `scripts/measure-budgets.mjs`, `scripts/budgets.json` | Swap 4 old files for 7 new `full_nextjs_ui` files; set cap to `measured + ~5%` (`<= 175000` B) |

**Shared helper command (PowerShell, used across Tasks 1–4):**
```powershell
node -e "const fs=require('fs'); for(const f of process.argv.slice(1)){ const t=fs.readFileSync(f,'utf8'); const lines=t.split('\n').length; const bytes=Buffer.byteLength(t,'utf8'); const crlf=t.includes('\r\n'); const toc=/^##\s+Contents\b/m.test(t.split('\n').slice(0,30).join('\n')); const leak=/\b(ask_question|AskUserQuestion|request_user_input|default_mode_request_user_input|invoke_subagent|update_steps|TodoWrite|update_plan|todowrite|view_image)\b/.test(t); const latest=/@latest\b/i.test(t); console.log(f, {lines, bytes, crlf, tocOk: lines<=100||toc, leak, latest}); if(crlf||lines>100&&!toc||leak||latest) process.exitCode=1; }" <files...>
```

---

### Task 1: Core Guide & Standalone `docs/CODE_STANDARD.md` Template

**Files:**
- Rewrite: `skills/app-architect/references/code-standard-guide.md`
- Create: `skills/app-architect/references/code-standard-template.md`

**Interfaces:**
- Produces:
  - `code-standard-guide.md` — trigger table naming exact files: `code-standard-template.md`, `code-standard-frontend.md`, `code-standard-mobile.md`, `code-standard-backend.md`, `code-standard-database.md`, `code-standard-testing.md`, `code-standard-enforcement.md`, `code-standard-extra-runtimes.md`.
  - `code-standard-template.md` — defines the canonical RFC-2119 + `[enforced]`/`[review]` legend, the `§4` master file-size cap table (40/60/80/100/120/150/200 lines), and `§6` insertion slots consumed by Tasks 2–4.

- [ ] **Step 1: Rewrite `skills/app-architect/references/code-standard-guide.md` (~45–60 lines, target `<= 3500` B)**
  Include:
  - 6-step workflow matching Spec §5.1: (1) Inventory (brownfield preserves existing convention docs and links them instead of overwriting; flag doc-vs-config drift), (2) Select active modules from trigger table, (3) Assemble `docs/CODE_STANDARD.md` from `code-standard-template.md` + active modules (fill real stack/paths/commands, log idiom mappings/exceptions in §5, mark inapplicable layers `N/A - <reason>`), (4) Link `docs/CODE_STANDARD.md` from `docs/ARCHITECTURE.md` §8 (pointer + critical repo-specific overrides only) and `AGENTS.md`, (5) Wire enforcement into Wave 0 & CI (prove every new structural guard with one allowed and one rejected example), (6) Editing rules (read owning sections before coding, run Automated commands, check Review criteria in diff, fix rules at source — never suppress).
  - Trigger table mapping every surface/layer to its exact `code-standard-*.md` relative link (note: keep links valid only to files created by Tasks 1–4; Task 6 validates all links together).

- [ ] **Step 2: Create `skills/app-architect/references/code-standard-template.md` (target `~10000–13000` B, `## Contents` TOC in lines 1–30)**
  Mirror the clarity and scannability of a real engineering handbook, with LF endings and the following exact sections:
  - Metadata header (`Status`, `Applies to`, `Audience`, `Stack Profile`, RFC-2119 legend `MUST` / `MUST NOT` / `SHOULD` / `MAY` + `[enforced]` / `[review]`).
  - `## 1. Principles` — 6 sharp principles (thin entry points, one responsibility/file, explicit over implicit & dynamic by default, server-private data stays off client, machine-check what can be machine-checked, single typed error contract).
  - `## 2. Architecture Links & Version Policy` — pointer links to `docs/ARCHITECTURE.md#2-tech-stack`, `#6-folder-structure`, `#7-import-boundaries`, and `#11-testing--wave-0-quality-gates` (explicit note: SSOT lives there, do not copy snapshots) + core dep exact-pinning policy, frozen lockfile install, runtime `engines`/version file, update cadence, generated/managed-file policy (do not hand-edit generated files; regenerate or isolate edits).
  - `## 3. Module Boundaries & Public API` — unidirectional imports referencing `docs/ARCHITECTURE.md#7-import-boundaries`, client-safe `index` vs server-only `server` barrel contracts, no deep cross-module imports, barrel size discipline.
  - `## 4. Global Rules (All Files)` — English code/comments/errors/docs; naming (kebab-case + dot role suffixes default + idiom-mapping slot); named exports only except framework-required; imports (alias across modules, relative inside); strict typing (no `any`/untyped escape hatches, prefer `type` or language equivalent); function size (**max 40 lines** default, excluding UI component render/build bodies bounded by file cap); **authoritative master File Size Cap table** (40, 60, 80, 100, 120, 150, 200 lines excluding blanks/comments/generated, listing every role cleanly across Web/Mobile/BE/DB/Tests); env access (single validated startup module only); comments (*why* not *what*, zero commented-out code); pure utils vs side-effecting infra; shared validation schemas (zero server/DB imports).
  - `## 5. Stack Idiom Mapping & Exceptions` — table columns: `Default Rule | Stack Choice | Idiomatic Equivalent / Exception | Rationale` (with 3 concrete example rows: Go `error` returns, Python `snake_case`, framework-required default exports).
  - `## 6. Active Layer Standards` — concise insertion slots pointing to `code-standard-frontend.md`, `code-standard-mobile.md`, `code-standard-backend.md`, `code-standard-database.md`, `code-standard-extra-runtimes.md`, `code-standard-testing.md` (with `N/A - <reason>` instruction).
  - `## 7. Cross-Cutting Rules` — public data flow line (`Entry -> Parse & Resolve Actor -> Use Case -> Storage Adapter -> Minimal DTO -> Present / Invalidate`), `Result<T>` & `ErrorCode` contract, reading data & DTOs, caching discipline (scoped key incl. tenant/actor, TTL, invalidation, refresh-failure behavior), mutations & invalidation, observability & logging redaction, links to `security-and-privacy.md` and `domain-edge-cases.md`.
  - `## 8. Enforcement Matrix` — slot instantiated from `code-standard-enforcement.md`.
  - `## 9. Items to Verify During Scaffolding` — pointer to `docs/ARCHITECTURE.md#11-testing--wave-0-quality-gates` plus standard-specific Wave 0 checks (ESLint flat-config glob overrides, ORM casing mapping, auth custom ID generation, formatter/lint interaction).
  - `## 10. Out of Scope` — valid relative links inside `app-skills` (`security-and-privacy.md`, `domain-edge-cases.md`, `../../app-execute/references/platform-checklists.md`, `../../app-execute/references/git-safety.md`) plus plain-text reference to target app's `AGENTS.md`.
  - **Fence safety (Review Focus #1):** do NOT emit raw markdown link syntax like `[Tech Stack](docs/ARCHITECTURE.md#2-tech-stack)` outside a regex-safe fence — wrap the target-app skeleton inside a ` ````markdown ` block only if inner triple-backtick code fences don't precede unresolvable target-app links, OR show target-app links as inline-backticked template paths (e.g. `` `[Tech Stack](docs/ARCHITECTURE.md#2-tech-stack)` ``) so `scripts/validate-skills.mjs` `checkLinks()` never reports false broken links inside `app-skills`.

- [ ] **Step 3: Verify formatting, byte sizes, TOC, EOL, and template link safety**
  Run the shared helper command on both files, plus a quick link-check simulation matching `validate-skills.mjs` (ignore only links to `code-standard-*.md` files belonging to Tasks 2–4):
  ```powershell
  node -e "const fs=require('fs'),path=require('path'); for(const f of ['skills/app-architect/references/code-standard-guide.md','skills/app-architect/references/code-standard-template.md']){ const t=fs.readFileSync(f,'utf8').replace(/\`\`\`[\s\S]*?\`\`\`/g,'').replace(/\`[^\`\n]+\`/g,''); for(const m of t.matchAll(/\]\(([^)\s]+)\)/g)){ const tgt=m[1].split('#')[0]; if(/^(https?:|mailto:|data:)/.test(tgt)) continue; if(/code-standard-(frontend|mobile|backend|database|testing|extra-runtimes)\.md$/.test(tgt)) continue; const full=tgt?path.resolve(path.dirname(f),tgt):path.resolve(f); if(!fs.existsSync(full)){ console.error('BROKEN:',f,'->',m[1]); process.exitCode=1; } } }"
  ```
  Expected: exit code `0`, `crlf: false`, `tocOk: true`, `leak: false`, `latest: false`, zero broken non-pending links, combined bytes `<= 16500` B.

- [ ] **Step 4: Commit**
  ```powershell
  git add skills/app-architect/references/code-standard-guide.md skills/app-architect/references/code-standard-template.md
  git commit -m "docs(app-architect): rewrite code-standard guide and add standalone template"
  ```

---

### Task 2: Web Frontend & Mobile Layer Modules

**Files:**
- Create: `skills/app-architect/references/code-standard-frontend.md`
- Create: `skills/app-architect/references/code-standard-mobile.md`

**Interfaces:**
- Consumes: `code-standard-template.md` (`[enforced]`/`[review]` legend, RFC-2119 style, §4 master file-size cap table — reference it, do NOT duplicate it).
- Produces: reusable Web UI and Mobile rules inserted into `docs/CODE_STANDARD.md` §6.

- [ ] **Step 1: Create `skills/app-architect/references/code-standard-frontend.md` (`## Contents` TOC in lines 1–30, target `~150–210` lines, `<= 11500` B)**
  Cover all Spec §5.1.2 subsections with crisp RFC-2119 rules + `[enforced]`/`[review]` tags:
  1. Route/Screen Entry, Loaders & Skeletons
  2. Server vs Client Boundary (smallest client boundary, serializable props, composition via `children`)
  3. Component Structure (one primary component/file, private subcomponent `<30` lines, extract logic `>30` lines or `>3` hooks/composables; refer to template §4 cap table)
  4. Props & Callbacks (`<Name>Props`, ~5-prop soft cap, `onX` callbacks, no generic wrapper bloat)
  5. Lifecycle & Effects (no data fetching or derived state in effects; deterministic cleanup for subscriptions/timers/abort signals; compiler/memoization defaults)
  6. State Management (strict precedence: local -> URL search params -> scoped client UI store -> remote query cache; never mirror server state in global UI store; selector-only consumption; reset account state on logout)
  7. Forms & Validation (shared pure schema, single validation message source, double-submit guard, normalized failure channels)
  8. Styling & Assets (design-token CSS vars, utility merge/variant helper, no arbitrary magic values/raw styles, optimized image/link/font primitives)
  9. Loading/Empty/Error States & Accessibility (explicit boundaries, semantic HTML, label on every input, locked accessible primitives — no raw `<select>`/`input[type=date]` without `ADR-*`, keyboard/focus, a11y lint at `error`; link `../../app-execute/references/platform-checklists.md` for SEO/i18n/RTL)
  10. Client Data Fetching & SSR Hydration (key factory scoped by tenant/actor + pagination, request-scoped prefetch, zero ad-hoc raw `fetch` inside components)
  - Include 2–3 short, clean, stack-adaptable TS/JSX snippets (e.g., server-loader + thin client leaf + query-key factory).

- [ ] **Step 2: Create `skills/app-architect/references/code-standard-mobile.md` (`## Contents` TOC in lines 1–30, target `~120–170` lines, `<= 10000` B)**
  Cover all Spec §5.1.3 subsections (RN/Expo + Flutter adaptable):
  1. Layering (`presentation/screens` -> `domain/state` -> `data/repositories`) & Role Overrides (refer to template §4 cap table)
  2. Navigation & Deep Links (typed routes, untrusted deep-link param validation, safe fallback route)
  3. App Lifecycle (foreground/background/cold-start, listener cleanup, state preservation & resume)
  4. Permissions (just-in-time request, denied/permanently-denied recovery UI, zero startup permission walls)
  5. Offline, Local Storage & Identity Isolation (account/tenant-scoped local DB/cache, keychain/secure enclave for tokens/secrets, full wipe on logout/account switch; link `domain-edge-cases.md#1-pwa-service-worker--offline-update-ux` and `../../app-execute/references/platform-checklists.md#3-mobile-store-release-readiness-ios--android`)
  6. Device UI & Accessibility (safe-area insets, keyboard avoidance, dynamic font scaling, minimum touch target `>=44pt/48dp`, dark/light contrast, screen reader labels)
  7. Performance & Lists (virtualized lists with stable keys, memoize heavy items only when measured/required, image sizing/caching, keep heavy work off UI thread)
  8. Native Bridge & Platform Modules (isolated behind typed repository/service adapter)
  - Include 2 short adaptable snippets (typed deep-link handler + account-scoped repository/wipe contract).

- [ ] **Step 3: Verify both files**
  Run the shared helper command on both files. Also confirm neither file reproduces a full multi-tier line-cap table (`40–60`, `80–120`, `150–200`).
  Expected: exit code `0`, `crlf: false`, `tocOk: true`, `leak: false`, `latest: false`, `frontend <= 11500` B, `mobile <= 10000` B.

- [ ] **Step 4: Commit**
  ```powershell
  git add skills/app-architect/references/code-standard-frontend.md skills/app-architect/references/code-standard-mobile.md
  git commit -m "docs(app-architect): add frontend and mobile code standard modules"
  ```

---

### Task 3: Backend, Database & Testing Layer Modules

**Files:**
- Create: `skills/app-architect/references/code-standard-backend.md`
- Create: `skills/app-architect/references/code-standard-database.md`
- Create: `skills/app-architect/references/code-standard-testing.md`

**Interfaces:**
- Consumes: `code-standard-template.md` (`ErrorCode`, `Result<T>`, legend, §4 cap table).
- Produces: reusable Backend, Database, and Testing rules inserted into `docs/CODE_STANDARD.md` §6.

- [ ] **Step 1: Create `skills/app-architect/references/code-standard-backend.md` (`## Contents` TOC in lines 1–30, target `~160–220` lines, `<= 12500` B)**
  Cover all Spec §5.1.4 subsections (standalone APIs + meta-framework server layers):
  1. Vertical Flow (`Entry -> Parse & Resolve Actor -> Middleware/Guards -> Service/Use Case -> Repository/Adapter -> DTO -> Map Response / Invalidate`)
  2. Entry / Controller / Route Handler / Mutation Action (thin, validate via shared schema, resolve trusted actor, delegate once, invalidate cache after commit, map `Result<T>`)
  3. Middleware & Pipeline Ordering (request ID/correlation -> security headers/CORS -> rate limit -> auth/session -> body/timeout limits -> logging -> central error handler; link `security-and-privacy.md#2-web--api-hardening`)
  4. Service / Use Case (owns business invariants + object/tenant authz, pure of HTTP/cookies/headers/cache calls, returns `Result<T>` for expected failures, lets unexpected exceptions bubble)
  5. Repository / Data-Access Adapter (only layer importing DB client/ORM unless explicitly merged into server-only service; explicit column selects; parameterized queries; tenant predicate)
  6. DTO & Serialization (explicit output projection, never return raw DB rows/ORM entities/secrets, strict request allowlist against mass assignment)
  7. Error Handling (`ErrorCode` union -> HTTP status / RPC code / CLI exit / UI message; consistent envelope `{ error: { code, message, details?, requestId } }`; single client normalizer; central unexpected error logger with redacted payloads)
  8. API Contracts (versioning, pagination default + max cap, sort/filter allowlists, idempotency keys on non-idempotent writes, backward compatibility for independently shipped clients)
  9. External Integrations (typed adapter + mock seam, bounded timeouts, retry with jitter/backoff on safe ops only, HMAC + timestamp webhook verification, dead-letter handling)
  10. Background Jobs, Queues & Realtime (typed event envelope, tenant scope, dedupe/idempotency key, bounded retry, ack only after durable commit, terminal failure state, authz on realtime channels)
  - Include 2–3 short stack-adaptable TS snippets (`Result<T>`/`ErrorCode` + Entry/Action + Service/Repo seam).

- [ ] **Step 2: Create `skills/app-architect/references/code-standard-database.md` (`## Contents` TOC in lines 1–30, target `~140–200` lines, `<= 11000` B)**
  Cover all Spec §5.1.5 subsections (relational SQL + NoSQL/device-local SQLite notes):
  1. Schema Layout (client separated from schema definitions; one table/entity per file; shared columns helper; centralized relations to prevent circular imports; generated auth schema policy)
  2. Naming Conventions (plural `snake_case` tables, `snake_case` DB columns, language-idiomatic code properties via ORM casing mapping, `fk_`/`idx_`/`uq_`/`chk_` naming)
  3. Primary Keys & IDs (UUID v7 / time-sortable app-generated IDs default across ALL tables including auth tables, or explicit ADR for integer/identity sequences)
  4. Shared Columns & Timestamps (`created_at`/`updated_at` UTC `timestamptz`, auto-refresh `updated_at`, explicit soft-delete vs hard-delete policy per entity with partial unique indexes where soft-deleted)
  5. Foreign Keys, Constraints & Types (explicit `onDelete` on every FK + mandatory index on FK columns; DB-level `NOT NULL`, `CHECK`, `UNIQUE`, enums/lookup tables; monetary values as integer minor units + ISO 4217 currency — never float; link `domain-edge-cases.md#3-billing-subscriptions--payments`; structured JSON only for genuinely variable payloads with schema validation)
  6. Multi-Tenant Scoping (explicit `tenant_id` column + composite index + repository predicate or RLS; zero unscoped queries)
  7. Query Discipline (explicit selects, zero `SELECT *`, parameterized only, prevent N+1, bounded pagination preferring keyset/cursor for large tables, explicit transactions for multi-table writes & read-modify-write invariants, pessimistic/optimistic concurrency)
  8. Migrations (generated & committed, versioned, never hand-edited after apply, `push` only for throwaway local DBs; link `security-and-privacy.md#4-release-safety-zero-downtime-migrations--observability`)
  9. Seeds & Test Fixtures (idempotent dev seeds separated from prod migrations; shared test factories)
  10. Document/NoSQL & Device-Local SQLite Notes (schema versioning on read, explicit indexes, cold-start upgrade tests, per-account key scoping)
  - Include 2 short adaptable SQL/ORM snippets (table with UUID v7, FK `onDelete` + index, minor-unit money, composite tenant index + explicit transaction pattern).

- [ ] **Step 3: Create `skills/app-architect/references/code-standard-testing.md` (`## Contents` TOC in lines 1–30, target `~110–160` lines, `<= 8500` B)**
  Cover all Spec §5.1.6 subsections:
  1. Test Strategy & Placement Matrix (Unit / Integration / Contract / E2E — placement, speed, real vs mocked deps, minimum proof)
  2. Unit Tests (co-located; required for pure utils, schemas, domain rules/authz branches, interactive UI; AAA structure; fake timers; mock I/O only in unit tests; zero large snapshot tests)
  3. Integration Tests (real DB/adapter via container or local service — never mocked DB; shared factories; rollback/truncate/fresh-schema isolation; fresh + populated prior-schema migrations, tenant denial, concurrency/retry/rollback, DTO round-trip)
  4. Contract Tests (same suite run against mock and real persistence/integration adapters across Mock->Real seam)
  5. Factories & Fixtures (builders in `tests/factories/`, deterministic defaults, overrideable, zero real PII)
  6. E2E Tests (feature-scoped specs, page/screen objects, role/label selectors with test IDs fallback only, zero arbitrary sleeps/`waitForTimeout`, seed via API/factory not UI clicks, isolated auth setup reused via storage/session state, failure artifacts under git-ignored dir; Maestro/Detox/`integration_test` note for mobile)
  7. Test Naming & Independence (one feature/unit per file, order-independent, zero shared mutable state)
  - Include 2 short adaptable snippets (unit AAA + shared factory builder).

- [ ] **Step 4: Verify all 3 files**
  Run the shared helper command on all 3 files, plus confirm no duplicate master cap table.
  Expected: exit code `0`, `crlf: false`, `tocOk: true`, `leak: false`, `latest: false`, `backend <= 12500` B, `database <= 11000` B, `testing <= 8500` B.

- [ ] **Step 5: Commit**
  ```powershell
  git add skills/app-architect/references/code-standard-backend.md skills/app-architect/references/code-standard-database.md skills/app-architect/references/code-standard-testing.md
  git commit -m "docs(app-architect): add backend, database, and testing code standard modules"
  ```

---

### Task 4: Extra Runtimes & Enforcement Modules

**Files:**
- Create: `skills/app-architect/references/code-standard-extra-runtimes.md`
- Rewrite: `skills/app-architect/references/code-standard-enforcement.md`

**Interfaces:**
- Consumes: `skills/app-plan/references/ci-templates.md` (CI alignment: conditional DB service container + recommended pinned secret scanning), `security-and-privacy.md#5-ai-backed-features-gate-conditional`.
- Produces: conditional runtime profiles + copyable enforcement matrix and guards instantiated into `docs/CODE_STANDARD.md` §8 and Wave 0 CI.

- [ ] **Step 1: Create `skills/app-architect/references/code-standard-extra-runtimes.md` (`## Contents` TOC if >100 lines, target `~80–130` lines, `<= 7500` B)**
  Cover all Spec §5.1.7 conditional profiles (loaded only when active):
  - **Desktop (Tauri / Electron):** typed IPC contracts, allowlisted bridge/capabilities, validate inputs at privileged handler, zero Node/FS access in renderer, OS matrix checks.
  - **CLI:** thin command entry (arg parse, stdout/stderr formatting, stable exit codes mapped from `ErrorCode`, machine-readable JSON flag when promised), pure core logic, FS/network in adapters, isolated temp-dir tests.
  - **AI / LLM-Backed Features:** versioned prompts and output schemas, treat all model/retrieved content as untrusted, enforce tool permissions/budgets/timeouts/step caps in code (link `security-and-privacy.md#5-ai-backed-features-gate-conditional`), deterministic stub contract tests + redacted golden eval set.

- [ ] **Step 2: Rewrite `skills/app-architect/references/code-standard-enforcement.md` (`## Contents` TOC if >100 lines, target `~120–170` lines, `<= 10000` B)**
  Cover all Spec §5.1 enforcement items (strictly NO `@latest`, NO unpinned `npx --yes`):
  - Full Enforcement Matrix covering: file-size limits, function cap (40 lines), layer/dependency imports, module public API/barrels, export policy, typing/no-`any`, env access, client/server boundaries, caching bans, formatting, a11y, generated-file integrity, tests, security/dependency audit — each mapped to Generic + JS/TS, Python, Go/Rust/Dart automated mechanism AND Review evidence.
  - Copyable ESLint flat-config snippet (import boundary with **both** alias and relative-path bypass caveat, `max-lines`, `no-restricted-properties` for `process.env` outside env module) + concise equivalent guard snippets/config notes for Python (`ruff` + `import-linter`), Go (`depguard` via `golangci-lint`), and Dart (`analyzer` + `custom_lint`).
  - Required CI pipeline stages aligned with `../../app-plan/references/ci-templates.md`: frozen install, typecheck, lint, format check, unit tests, integration tests (with real DB/adapter service container **when a persistent DB is active**), build, E2E (when UI/critical flows apply), dependency audit, and **recommended** secret scanning using a pinned CLI version or full 40-char commit SHA (per `docs/WORKFLOW_CONTRACT.md` §7).
  - Verification recipe: prove every new structural guard with one allowed and one rejected fixture before relying on it in CI.

- [ ] **Step 3: Verify both files**
  Run the shared helper command on both files, plus verify zero unpinned `npx --yes` occurrences:
  ```powershell
  Select-String -Path skills/app-architect/references/code-standard-enforcement.md,skills/app-architect/references/code-standard-extra-runtimes.md -Pattern 'npx\s+(--yes|-y)|@latest'
  ```
  Expected: helper exits `0`, `Select-String` produces zero unpinned matches, `enforcement <= 10000` B, `extra-runtimes <= 7500` B.

- [ ] **Step 4: Commit**
  ```powershell
  git add skills/app-architect/references/code-standard-extra-runtimes.md skills/app-architect/references/code-standard-enforcement.md
  git commit -m "docs(app-architect): add extra-runtimes module and rewrite enforcement checks"
  ```

---

### Task 5: Delete Legacy Files & Update Cross-References + CI Alignment

**Files:**
- Delete: `skills/app-architect/references/code-standard-roles.md`
- Delete: `skills/app-architect/references/code-standard-patterns.md`
- Delete: `skills/app-architect/references/code-standard-runtimes.md`
- Modify: `skills/app-architect/SKILL.md`
- Modify: `skills/app-architect/references/architecture-template.md`
- Modify: `skills/app-architect/references/folder-patterns.md`
- Modify: `skills/app-architect/references/tech-stack-guide.md`
- Modify: `skills/app-plan/SKILL.md`
- Modify: `skills/app-plan/references/agents-md-template.md`
- Modify: `skills/app-plan/references/ci-templates.md`
- Modify: `skills/app-plan/references/readme-template.md`
- Modify: `skills/app-plan/assets/project-kit/skills/app-review/SKILL.md`
- Modify: `README.md`
- Modify: `docs/WORKFLOW_CONTRACT.md`

**Interfaces:**
- Consumes: the 9 filenames finalized in Tasks 1–4.
- Produces: consistent links to `docs/CODE_STANDARD.md` (with brownfield fallback) and valid internal `app-skills` links across all skills and docs.

- [ ] **Step 1: Delete the 3 superseded reference files**
  ```powershell
  git rm skills/app-architect/references/code-standard-roles.md skills/app-architect/references/code-standard-patterns.md skills/app-architect/references/code-standard-runtimes.md
  ```

- [ ] **Step 2: Update `skills/app-architect/` files**
  - `SKILL.md` (keep `<= 3000` B — currently `2857` B; keep `state-schema.md#direct-invocation`, keep concise): update title/Owns/Procedure step 3/step 5 to emit `docs/CODE_STANDARD.md` from `code-standard-guide.md` + `code-standard-template.md` + matching layer modules (preserving brownfield docs).
  - `references/architecture-template.md` §8: replace empty table with concise pointer to `docs/CODE_STANDARD.md` (plus brownfield fallback to existing repo conventions) and a small optional repo-specific overrides table (`Rule | Override / Exception | Rationale | Enforcement`).
  - `references/folder-patterns.md` item 2B: replace `[code-standard-patterns.md](code-standard-patterns.md)` with `[code-standard-frontend.md](code-standard-frontend.md)` and `[code-standard-backend.md](code-standard-backend.md)`.
  - `references/tech-stack-guide.md` Recording & Proofs: keep link to `code-standard-guide.md` and note emitted `docs/CODE_STANDARD.md` (greenfield) / existing convention docs (brownfield).

- [ ] **Step 3: Update `skills/app-plan/` files**
  - `SKILL.md`: align wording with `docs/CODE_STANDARD.md` (keep concise and `<= 3000` B; keep link to `code-standard-guide.md`).
  - `references/agents-md-template.md`: in §1 SSOT Map, add markdown link `[Code Standard](docs/CODE_STANDARD.md)` alongside existing `#2-tech-stack`, `#7-import-boundaries`, and `#8-code-standards` links (do NOT use a bare backticked path, so brownfield projects without `docs/CODE_STANDARD.md` do not trip `appctl check agents`); add 1 short note right under the heading/comment to substitute existing convention doc on brownfield. Keep instantiated root template `<= 100` lines.
  - `references/ci-templates.md` §1: add a 1-line conditional comment/note after `npm test` for a DB service container + `npm run test:integration` when a persistent DB is active (matching `code-standard-enforcement.md`).
  - `references/readme-template.md`: replace `[Code Standards](docs/ARCHITECTURE.md#8-code-standards)` with `[Code Standard](docs/CODE_STANDARD.md)` and note fallback to `docs/ARCHITECTURE.md#8-code-standards` or existing convention doc on brownfield.
  - `assets/project-kit/skills/app-review/SKILL.md`: keep frontmatter untouched and file `<= 1500` B; update line 11 to load `docs/CODE_STANDARD.md` (or existing repo conventions / `docs/ARCHITECTURE.md#8-code-standards`).

- [ ] **Step 4: Update `README.md` and `docs/WORKFLOW_CONTRACT.md`**
  - `README.md`: update "Stack and Code Standards" prose + generated project tree (`docs/CODE_STANDARD.md` greenfield, preserved on brownfield) and `app-architect` main outputs cell.
  - `docs/WORKFLOW_CONTRACT.md`: update "Stack and standards handoff" bullet to mention `docs/CODE_STANDARD.md` (greenfield) / existing convention docs (brownfield), keeping `docs/ARCHITECTURE.md` SSOT note clear.

- [ ] **Step 5: Verify zero stale refs, byte caps, and `agents-md-template.md` line count**
  ```powershell
  Select-String -Path (Get-ChildItem -Path skills,addons,docs,README.md,scripts,tests,evals,bench -Recurse -File | Where-Object { $_.FullName -notmatch 'docs[\\/]superpowers' -and $_.Extension -in '.md','.mjs','.js','.json' }).FullName -Pattern 'code-standard-(roles|patterns|runtimes)\.md'
  node -e "const fs=require('fs'); console.log('app-architect SKILL.md:', fs.statSync('skills/app-architect/SKILL.md').size); console.log('app-plan SKILL.md:', fs.statSync('skills/app-plan/SKILL.md').size); console.log('app-review SKILL.md:', fs.statSync('skills/app-plan/assets/project-kit/skills/app-review/SKILL.md').size);"
  ```
  Expected: zero hits for deleted filenames, `app-architect/SKILL.md <= 3000`, `app-plan/SKILL.md <= 3000`, `app-review/SKILL.md <= 1500`. Check instantiated root `AGENTS.md` block in `agents-md-template.md` is well under 100 lines.

- [ ] **Step 6: Commit**
  ```powershell
  git add -A skills/app-architect skills/app-plan README.md docs/WORKFLOW_CONTRACT.md
  git commit -m "docs: wire standalone CODE_STANDARD.md across skills, templates, and docs"
  ```

---

### Task 6: Update Budget Track, Ceiling & Full Verification

**Files:**
- Modify: `scripts/measure-budgets.mjs`
- Modify: `scripts/budgets.json`

**Interfaces:**
- Consumes: exact UTF-8 byte sizes of the 7 `full_nextjs_ui` files from Tasks 1, 2, 3, and 4.
- Produces: accurate `full_nextjs_ui` track tracking and ceiling (`measured + ~5%` headroom, `<= 175000` B).

- [ ] **Step 1: Update `full_nextjs_ui` in `scripts/measure-budgets.mjs`**
  Replace:
  - `skills/app-architect/references/code-standard-roles.md`
  - `skills/app-architect/references/code-standard-patterns.md`
  With:
  - `skills/app-architect/references/code-standard-template.md`
  - `skills/app-architect/references/code-standard-frontend.md`
  - `skills/app-architect/references/code-standard-backend.md`
  - `skills/app-architect/references/code-standard-database.md`
  - `skills/app-architect/references/code-standard-testing.md`
  (Keeping `code-standard-guide.md` and `code-standard-enforcement.md` in the list — 7 code-standard files total, `41` files in `full_nextjs_ui`.)

- [ ] **Step 2: Measure exact total and update `scripts/budgets.json`**
  Run:
  ```powershell
  node scripts/measure-budgets.mjs --json
  ```
  Read `tracks.full_nextjs_ui.bytes`. Compute `cap = Math.ceil((bytes * 1.05) / 1000) * 1000`.
  - If `cap <= 175000`, set `"full_nextjs_ui": <cap>` in `scripts/budgets.json` (touch NO other field in `budgets.json`).
  - If `cap > 175000`, trim verbose prose in the largest new `code-standard-*.md` files without dropping any required rule, re-measure, and repeat until `cap <= 175000`.

- [ ] **Step 3: Run full validation, budget, test, eval, and release checks + SSOT check**
  ```powershell
  npm run sync:check; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  npm run validate; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  npm run budgets; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  npm test; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  npm run eval:offline; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  npm run release:check; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
  ```
  Also confirm single authoritative cap table (no full `40–60` / `80–120` / `150–200` duplicate table outside `code-standard-template.md`) and LF endings across all edited files:
  ```powershell
  Select-String -Path skills/app-architect/references/code-standard-*.md -Pattern '\|\s*40[^0-9]*60|\|\s*80[^0-9]*120|\|\s*150[^0-9]*200'
  ```
  Expected: all 6 npm scripts exit `0` (`skills valid`, all budgets `PASS`, all tests pass, offline eval passes, release check passes) and `Select-String` matches **only** `code-standard-template.md` (or zero if formatted as exact single-number rows inside `code-standard-template.md`).

- [ ] **Step 4: Commit**
  ```powershell
  git add scripts/measure-budgets.mjs scripts/budgets.json
  git commit -m "chore(budgets): track modular code-standard files in full_nextjs_ui"
  ```
  (If any `code-standard-*.md` file was trimmed in Step 2, include it in the commit or a separate commit.)

---

## Self-Review Summary

- **Spec coverage:** Every file in Spec §5.1 (9 files created/rewritten, 3 deleted) and §5.2 (13 modified files) maps to Tasks 1–6. Resolved decisions §5.3.1–§5.3.9 (SSOT split, 175 KB ceiling, CI alignment, untouched `appctl.mjs`/`state-schema.md`/`evals/grade-project.mjs`, English, zero npm deps, TOC/LF discipline, single cap table) are pinned in Global Constraints and owning tasks.
- **Step scan:** Every step specifies exact paths, target budgets, sections, commands, and pass conditions — no prose transcripts or vague TBDs.
- **Type / name consistency:** All 9 filenames (`guide`, `template`, `frontend`, `mobile`, `backend`, `database`, `testing`, `extra-runtimes`, `enforcement`) match identically across Task 1–6, File Map, and Spec.
- **Review Focus:** All 5 uncovered risks are pinned to concrete verification steps.
- **Proportion:** Plan (~260 lines) is proportional to the spec (159 lines) and describes decisions, interfaces, and checks rather than transcribing all 9 markdown files.
