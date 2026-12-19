# Agentic Application Engineering Workflow Contract

> Master specification governing all 12 skills in this repository. Every skill conforms to these boundaries, canonical IDs, questioning UX rules, and state schemas so the pipeline works like a symphony with zero overlap or token bloat.

---

## 1. Design Principles

1. **Archetype-Adaptive**: Adapts cleanly to fullstack web, client-only web, local-DB mobile, mobile+backend, desktop, and headless CLI/API apps. Never assumes UI or backend unless declared in `docs/PRD.md`.
2. **Strict SSOT (Zero Overlap)**: Each artifact owns one exclusive slice of decisions. Downstream docs reference upstream canonical IDs instead of restating prose.
3. **Minimal-Prompt Friendly & Gap-Sensitive**: Every skill works smoothly from a short prompt (e.g., *"start app-workflow"*, *"make a POS app"*, *"continue"*). Whenever required context or decisions are missing, the skill proactively surfaces them—never silently guessing or hallucinating.
4. **Harness-Optimal Questioning & Absolute Hard-Stop**: Ask questions using the harness's most UX-friendly interactive prompt tool (or crisp quick-reply markdown fallback) and **stop immediately** until the user answers.
5. **Progressive Disclosure, Speed & Token Efficiency**: Keep `SKILL.md` concise (~3–6 KB) and self-contained; store templates, schemas, and reference catalogs in `references/` loaded only when needed. Minimize both **tokens and wall-clock latency**: batch independent reads/searches/writes into **parallel tool calls in a single turn**, chain shell checks into one call, target **1 question round** (Round 2 only on new forks), default skills to `on-demand`, never duplicate `AGENTS.md`, and default Phase C to inline/reused-role execution (hard Wave-0 barrier, model-tier routing, silent-on-pass logs, reused QA server, DOM-first E2E, risk-tiered diff-scoped audits).
6. **Structural Quality**: Proper interactive UI controls, DRY reusability, stack-adapted standards, and user-testable milestones are enforced mechanically across planning, subagents, and automated exit gates.

---

## 2. Pipeline Order & Exclusive SSOT Boundaries

| Step | Skill | Inputs | Output (Exclusive SSOT) | Conditional |
| :- | :--- | :--- | :--- | :--- |
| 0 | `app-workflow` | Repo state | `.agents/workflow-state.json` — pipeline status, routing, skip/resume/revision cascade | Always |
| 1 | `app-prd` | User idea/brief | `docs/PRD.md` — problem, personas, app archetype (`has_ui`, `has_backend`, persistence), V1 capabilities, non-goals, constraints, success criteria | Required |
| 2 | `app-spec` | `PRD.md` | `docs/SPEC.md` — logical entities, `BR-*`, testable `FR-*` (Given/When/Then), access rules, domain edge cases, `NFR-*`, external integrations | Required |
| 3 | `app-architecture` | `PRD.md`, `SPEC.md` | `docs/ARCHITECTURE.md` — Mermaid topology/lifecycle/ERD, stack, UI primitive lock, DB migrations/seeds, Mock→Real repo boundary, API/integrations/storage, stack-adapted folders & import rules, DRY & cross-cutting conventions, env/deploy, Wave 0 tooling, `ADR-*` | Required |
| 4 | `app-flows` | `SPEC.md`, `ARCHITECTURE.md` | `docs/FLOWS.md` — nav map, `SCR-*` screen inventory & per-screen functional IA (regions, fields, actions, states, complex controls), user-observable `FLW-*` journeys & recovery UX, critical E2E matrix | Required (CLI/API maps commands/endpoints) |
| 5 | `app-design` | `ARCHITECTURE.md`, `FLOWS.md` | `docs/DESIGN.md` — aesthetic direction, semantic tokens (light/dark, typography, icons, z-index, states), `SCR-*` layout archetypes, `CMP-*` Reuse Matrix, Complex Controls Contract, overflow/microcopy/a11y; **locks `has_figcraft` opt-in before Phase B** | Skipped if `has_ui: false` |
| 6 | `app-curate-skills` | Phase A docs + `has_figcraft` flag | `.agents/skills/`, `.agents/skills-manifest.json` — right-sized, security-audited skill suite (incl. `project-figcraft` & UI craft skills if `has_figcraft: true`) | Required |
| 7 | `app-design-subagents` | `ARCHITECTURE.md`, `FLOWS.md`, `DESIGN.md`, `skills-manifest.json`, `has_figcraft` | `.agents/subagents/ROSTER.md`, `<role>.md` — right-sized specialists, disjoint `owned_paths`, read-only auditors, skill bindings (incl. `figcraft-designer` & early `visual-qa-auditor` if `has_figcraft: true`) | Required |
| 8 | `app-figcraft-design` | `DESIGN.md`, `FLOWS.md`, curated skills & `ROSTER.md` | `docs/design/` — Gate 0 visual references (`direction.md`), `app.figcraft` (Design System + open control states, Screens, States), `@2x` PNGs & `design-manifest.json` | **Optional / Skippable** |
| 9 | `app-plan-milestones` | Phase A + skills + `ROSTER.md` + optional `design-manifest.json` | `docs/tasks/INDEX.md`, `M<n>-<slug>.md` — user-testable milestones, Pre-Flight, Wave 0 tooling, compact `Files`/`Interfaces`/`Steps` tasks, User Test Scripts, Exit Gates | Required |
| 10 | `app-agents-md` | All Phase A + B | `AGENTS.md` (~60–100 lines, max 120) + optional scoped monorepo `apps/*/AGENTS.md` & 3-line `CLAUDE.md` pointer | Required |
| 11 | `app-execute-milestone` | `AGENTS.md`, `M<n>-*.md`, `.agents/` | Token-saver continuous execution (inline/reused-role default, hard Wave-0 barrier), self-healing, DOM-first E2E/visual, risk-tiered diff-scoped audits & User Test Report | Per milestone |

---

## 3. Canonical Cross-Reference IDs

| Artifact | Pattern | Example |
| :--- | :--- | :--- |
| Functional / Business / Non-Functional (`SPEC.md`) | `FR-001`, `BR-001`, `NFR-001` | `FR-012`, `BR-003` |
| Architecture Decision (`ARCHITECTURE.md`) | `ADR-001` | `ADR-002` |
| Screen / Surface (`FLOWS.md`) | `SCR-01-<Slug>` | `SCR-03-Settings` |
| User Journey (`FLOWS.md`) | `FLW-01` | `FLW-02-CreateInvoice` |
| Reusable UI Component (`DESIGN.md`) | `CMP-01` | `CMP-04-DateRangePicker` |
| Milestone & Task (`docs/tasks/`) | `M1`, `M1-T01`, `M1-FIX-01` | `M2-T07` |

---

## 4. `.agents/workflow-state.json` Schema

```json
{
  "version": 1,
  "project_name": "string",
  "app_archetype": "fullstack-web | client-only-web | mobile-local-db | mobile-fullstack | desktop | cli-api | hybrid",
  "has_ui": true,
  "has_backend": true,
  "has_figcraft": false,
  "steps": {
    "app-prd": { "status": "pending | in_progress | done | skipped", "artifact": "docs/PRD.md" },
    "app-spec": { "status": "pending", "artifact": "docs/SPEC.md" },
    "app-architecture": { "status": "pending", "artifact": "docs/ARCHITECTURE.md" },
    "app-flows": { "status": "pending", "artifact": "docs/FLOWS.md" },
    "app-design": { "status": "pending", "artifact": "docs/DESIGN.md" },
    "app-curate-skills": { "status": "pending", "artifact": ".agents/skills-manifest.json" },
    "app-design-subagents": { "status": "pending", "artifact": ".agents/subagents/ROSTER.md" },
    "app-figcraft-design": { "status": "pending", "artifact": "docs/design/design-manifest.json", "optional": true },
    "app-plan-milestones": { "status": "pending", "artifact": "docs/tasks/INDEX.md" },
    "app-agents-md": { "status": "pending", "artifact": "AGENTS.md" }
  },
  "active_milestone": "M1 | null"
}
```

---

## 5. Cross-Harness Questioning UX & Two-Gate Hard-Stop Protocol

Every Phase A & B skill (plus router gates and Phase C blockers) follows this protocol so questioning feels effortless in every harness and **never races ahead**:

1. **Gap-First Sensitivity & Minimal-Prompt Entry**:
   - Audit user input + existing workspace/upstream docs against the skill's required decision checklist.
   - Surface **every** missing, ambiguous, or unconfirmed high-impact decision (never silently guess or fabricate user preferences).
   - Never re-ask anything already answered unambiguously. Never complain when a prompt is minimal—guide the user smoothly starting with the highest-leverage missing context.
   - Even for detailed briefs, stress-test hidden trade-offs (scope bloat, role redundancy, edge cases, stack/deploy implications) rather than rubber-stamping.
2. **Harness-Optimal UX**:
   - **Prefer the harness's native interactive question tool FIRST** (e.g., `ask_question`, `AskUserQuestion`, `request_user_input`) for all bounded single-select or multi-select choices: concise question + brief "why it matters", 2–4 scannable options with trade-offs, `(Recommended)` placed first.
   - **Use plain text ONLY** when (a) genuinely open-ended input is needed (e.g., blank initial app idea or custom file/URL), or (b) the harness lacks an interactive question tool—in which case format clean numbered items (`a/b/c`, `(Recommended)` first) with a quick-reply hint (e.g., *"Reply like `1a, 2b, 3a` or type your own answers"*).
   - Target **1 crisp round** batching all unlocked critical decisions (up to ~5–6 high-leverage items). Run a 2nd round **only** if a reply exposes a genuine new high-impact fork—never trickle questions across turns. Never bundle unrelated decisions into a single *"Use all defaults?"* prompt.
   - **Draft Fast on Zero Ambiguity**: If upstream docs + user prompt already settle every critical decision, proceed directly to Gate 2 draft review (never invent filler questions).
3. **Fast-Turn Tool Discipline & Compact Gate 2**:
   - Batch independent reads, workspace probes, searches, and multi-file writes into **parallel tool calls** (1 turn instead of sequential waterfalls). Keep Gate 2 summaries ultra-scannable (5–10 crisp bullets/table) so the user can approve immediately.
4. **Absolute Hard Stop (Zero Continuation After Asking)**:
   - **Gate 1 (Before Drafting/Installing)**: Never ask discovery/confirmation questions and write/install target artifacts in the same turn. Set `steps["<skill>"].status = "in_progress"` (if state file exists), ask your questions, and **STOP IMMEDIATELY**—do not call artifact-writing tools alongside a question tool, and end your turn immediately for text questions.
   - **Gate 2 (Draft Review)**: After drafting/generating the artifact, keep `status = "in_progress"`, present a concise summary, ask for approval or edits, and **STOP IMMEDIATELY**. Mark `status = "done"` **only after** explicit user approval.
   - **Explicit-Only Fast-Track**: Skip discovery ONLY if the user explicitly asks to skip questions and use defaults. Neither a minimal prompt nor a detailed brief counts as Fast-Track.
5. **Phase C Exemption**: `app-execute-milestone` executes continuously wave-by-wave once Pre-Flight passes, stopping ONLY at the verified Milestone Exit Gate or genuine Pre-Flight/external blockers (where it also uses Harness-Optimal UX and Hard-Stops).

---

## 6. Four Non-Negotiable Quality Contracts

1. **Proper Interactive UI Controls**: `app-architecture` locks an accessible headless/UI primitive library; `app-design` defines portal layering, keyboard nav, open-state UX, and bans raw `<select>`/`<input type="date">`/`alert()`; `app-figcraft-design` draws open control states; `app-plan-milestones` schedules `components/ui/*` in M1 Wave 1; `app-execute-milestone` clicks them open in live E2E QA.
2. **Structural DRY & Reusability**: `app-architecture` defines shared layers & Rule of Two; `app-design` maps `CMP-*` across `SCR-*`; `app-plan-milestones` locks `Interfaces.Consumes/Produces`; writer subagents run *Inspect & Reuse Before Write*; `code-reviewer` blocks milestone completion on DRY violations.
3. **Stack-Adapted Codebase Standards**: `app-architecture` emits the exact idiomatic folder tree, unidirectional import boundaries, cross-cutting conventions, and Wave 0 strict `typecheck`/`lint`/`format`/`test` gates; `app-agents-md` distills them into lean root `AGENTS.md`.
4. **User-Testable Milestones & Lean Continuous Execution**: Every milestone delivers runnable, demoable user progress with a **Manual User Test Script** and **Automated Exit Gate**, executed continuously (Token-Saver default: sequential/reused roles, hard Wave-0 gate, silent-on-pass checks) until 100% green.

---

## 7. Skill Authoring Rules (For This Repo)

- **Valid Frontmatter**: lowercase hyphenated `name` + sharp, mutually exclusive third-person `description` optimized for minimal user prompts.
- **Self-Contained & Lean**: Target projects install only `skills/<name>/` (not this doc). Keep each `SKILL.md` concise (~3–6 KB) with self-contained rules; place templates, schemas, and catalogs in `references/` without duplicating them in `SKILL.md`.
- **Back-Sync Discipline**: When a downstream step uncovers a genuine upstream change, update the owning upstream SSOT doc before finalizing.
