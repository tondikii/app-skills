# Milestone Index & Superpowers-Style Task Plan Templates

> Compact, zero-boilerplate templates for `app-plan-milestones` (combining **user-testable milestone waves** with the zero-context precision of `obra/superpowers` `writing-plans`: exact `Files`, `Interfaces` (`Consumes`/`Produces`), and checkable executable steps).

---

## 1. Template: `docs/tasks/INDEX.md`

```markdown
# Milestone Roadmap — <Project Name>

> **Active Milestone**: `M1` | **Executor**: `app-execute-milestone`

| Milestone | File | User-Testable Outcome | Pre-Flight | Status | Progress |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `M1` | [M1-core-ui-mock.md](./M1-core-ui-mock.md) | Launch app, use core screens & proper custom controls with realistic mock data | Local SDK | `pending` | `0/N` |
| `M2` | [M2-real-persistence.md](./M2-real-persistence.md) | Swap mock adapter for real DB/API; full CRUD persists across reload | Local DB | `pending` | `0/N` |
| `M3` | [M3-auth-integrations.md](./M3-auth-integrations.md) | Auth/roles, secondary flows & integrations working end-to-end | Env keys | `pending` | `0/N` |
| `M4` | [M4-hardening-release.md](./M4-hardening-release.md) | Edge states, visual/a11y/perf/security audits, release build | Prod env | `pending` | `0/N` |

## Traceability Audit (0 Uncovered Allowed)
- `SPEC.md` (`FR-*`, `BR-*`, `NFR-*`): `100%` covered (`M1`–`M<last>`)
- `FLOWS.md` (`SCR-*`, `FLW-*`): `100%` covered (`M1`–`M<last>`)
- `DESIGN.md` (`CMP-*`): `100%` covered (`M1`–`M<last>`)

## User Feedback Loop
After testing `M<n>`, append any requested changes as `M<n>-FIX-01` inside `M<n>-<slug>.md`, verify, back-sync upstream docs if UX/spec changed, then mark `M<n>` `user_approved` and advance `Active Milestone` to `M<n+1>`.
```

---

## 2. Template: `docs/tasks/M<n>-<slug>.md`

```markdown
# M<n>: <Milestone Title>

> **Status**: `pending` | **Depends On**: None / `M<n-1>`
> **Goal**: <1–2 sentences on the runnable, user-testable deliverable.>
> **Pre-Flight**: Env: `<None / vars>` | Services: `<None / docker compose up -d>` | Dev: `<pnpm dev>` | Ready URL: `<http://localhost:3000>`

## User Test Script (How the User Verifies Progress)
1. Start `<dev command>` and open `<URL / simulator>`.
2. <Concrete user journey verifying core screens, open Select/DatePicker/Dialog controls, empty/error states, and persistence for this milestone.>
3. <Check responsive mobile viewport / Dark Mode if scoped.>

## Milestone Exit Gate (All Must Pass Before Stopping)
- [ ] `<typecheck>` + `<lint>` + `<format:check>` + `<build>` pass with 0 errors
- [ ] `<unit + integration tests>` pass (including regression suite from prior milestones on `M2+`)
- [ ] E2E QA (`playwright-cli` / mobile runner) passes target `FLW-*`, **clicking open complex controls** (Select, DatePicker, Dialog), with 0 console/network errors
- [ ] Parallel read-only audits (`code-reviewer`, `security-reviewer`, `visual-qa-auditor`) report **0 CRITICAL, 0 HIGH** (DRY, proper controls, import boundaries, visual parity vs `DESIGN.md`/FigCraft)

---

## Wave 0 — Foundation & Mechanical Tooling *(Sequential — `M1` only; `M2+` starts with persistence/API wave)*

### [ ] `M1-T01`: <Scaffold / Config Task Title>
`Subagent: foundation-tooling-engineer | Skills: project-conventions, context7 | Refs: ARCHITECTURE.md §6-11 | Depends: None`

**Files:**
- Create: `<exact/config/and/scaffold/files>`
- Modify: `<package.json / workspace config>`

**Interfaces:**
- Produces: `<verified scripts: typecheck, lint, format:check, test, build; canonical folder skeleton>`

**Steps:**
- [ ] Create canonical modular directory tree and configure strict typecheck, linter (with import boundaries), formatter, and test runner.
- [ ] Run `<typecheck && lint && format:check && test>` and confirm 0 errors.
- [ ] Commit atomic scaffold (`git add <files> && git commit -m "chore: initialize project scaffold and quality tooling"`).

---

## Wave 1+ — Behavioral / UI / Data Tasks *(Parallel — Disjoint Files)*

### [ ] `M1-T02`: <Concise Behavioral / Component / Feature Task Title>
`Subagent: <role> | Skills: <skills> | Refs: <FR-*/SCR-*/FLW-*/CMP-* + FigCraft PNG> | Depends: <IDs>`
`States: populated, loading, empty, filtered-empty, error` *(include for UI screen/component tasks)*

**Files:**
- Create: `<exact/path/to/file>`
- Modify: `<exact/path/to/existing>`
- Test: `<exact/path/to/test>`

**Interfaces:**
- Consumes: `<exact upstream schemas, components/ui/*, components/shared/*, lib/*, or repository signatures this task MUST reuse>`
- Produces: `<exact exported function/component/type signatures downstream tasks depend on>`

**Steps:**
- [ ] Write failing test(s) covering core behavior, `BR-*`, and required states.
- [ ] Run `<exact test command>` and confirm expected failure.
- [ ] Implement minimal, clean code following `ARCHITECTURE.md` boundaries and `DESIGN.md` controls (zero raw `<select>`/`<input type="date">`; inspect FigCraft PNG if `has_figcraft: true`).
- [ ] Run `<exact test + typecheck + lint command>` and confirm PASS.
- [ ] Commit atomic changes (`git add <files> && git commit -m "feat: ..."`).

*(Split Wave 1 cleanly: base primitives, complex controls [`Select`/`DatePicker`/`Dialog`/`Drawer`/`Table`], shared composites, and Mock Repositories in disjoint tasks; then Wave 2+ parallel vertical feature slices.)*

---

## Final Wave — E2E QA & Parallel Milestone Gate Audits

*(Atomic tasks for `e2e-qa-engineer` + parallel read-only `code-reviewer`, `security-reviewer`, and `visual-qa-auditor`.)*
```
