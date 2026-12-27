# Skill quality benchmark

Start each arm in a fresh disposable project. Seed Pantry when specified with `node bench/init-brownfield-fixture.mjs --out=<new-directory>`. `appctl` and `prepare-project.mjs` below refer to the assigned checkout's scripts in `skills/app-workflow/scripts/` and `skills/app-prepare/scripts/`. Run them from the fixture root or pass `--root=<fixture>`. Install the assigned core skills before invocation and install the assigned project kit before focused kit exercises.

## Evidence and scoring

Pin a clean baseline and candidate, the exact client, model, reasoning and permissions, the invocation method and auxiliary skills, and the fixture, brief and answers. Use the seed tree hash to pair Git projects and record the seed commit separately. For each case, start with one pair per available configuration. Alternate arm order for any comparison and collect at least three observable matched pairs. Use the same invocation style within a pair. For file-based fallback, copy the assigned skill tree into the disposable project and explicitly ask the harness to read that entry point. Record the loaded path from the tool trace and check its bytes against the assigned ref.

Start the clock at the first brief turn and stop at the named checkpoint. Log each active interval and separately log time waiting for scripted answers or human approvals. Include retries, tool calls, interventions and tokens where observable. Record missing measurements as null. Archive raw turns, created artifacts and command output in the disposable run directory. Use the same stop condition and answer script in both arms. Use `node evals/grade-compliance.mjs --project=<project> --track=<track> --transcript=<normalized.jsonl>` when there is a normalized trace, and `node evals/grade-project.mjs --scenario=<brownfield-feature|pantry-quick> --project=<project> --run-tests --json` for applicable project artifacts.

Give the evaluator anonymous artifact copies and trace excerpts with file/line or event citations. Record checkpoint and artifact ratings before restoring the run's identity. Use the [design rubric](../../docs/superpowers/specs/2026-12-27-cross-harness-skill-quality-design.md#benchmark-and-acceptance): 0 absent or contradicted, 1 present with a material gap, 2 actionable. Record the eight Pantry planning rows in order: PRD outcome, PRD boundaries, SPEC acceptance, SPEC failure rules, architecture alignment, architecture verification, FLOWS coverage, FLOWS observable behavior. Rate each required skill's outcome and verification separately. A known failure or bypass with valid setup counts even without timings. Cite what prevented completion or capture for every failed or inconclusive observation.

Run `node bench/skill-quality/score.mjs --runs=<evidence.json>` on a JSON array. Each row identifies `caseId`, `arm`, positive `pair`, `skillRef` and `configuration` (harness, client, version, model, reasoning, permissionMode, auxiliarySkillsRef, invocation, fixtureRef, briefRef, answersRef). Include `setup` (valid/unavailable), `checkpoint` (reached/failed/unobserved), `approval` (pass/fail/inconclusive), `materialFindings` and `skills` keyed by ID. A skill record contains `load` (observed/bypassed/unobserved), `loadedRef`, `outcome`, `evidence` and `citations`. Pantry planning adds eight ordered `planning` records with `score` and `citations`. Optional metrics are `activeMinutes`, `userWaitMinutes`, `totalMinutes`, `toolCalls`, `retries`, `interventions`, `tokensIn` and `tokensOut`.

## Calibration

The actionable sample is the UI snapshot's four planning docs. To reproduce the thin sample, substitute the following bodies, keeping the same IDs and each document's role.

| Document | Thin body |
| --- | --- |
| PRD | Inventory owners can edit items. V1 includes inventory, detail and edit. |
| SPEC | `FR-01` Edit items. Show an error if saving fails. `NFR-01` Support keyboard access. |
| ARCHITECTURE | `ADR-01` The edit page calls the API. `FR-01`, `NFR-01`. |
| FLOWS | `SCR-01` Inventory, `SCR-02` Detail, `SCR-03` Edit. `FLW-01` Open, edit and save. `FR-01`, `NFR-01`. |

## pantry-planning

Start in an empty project. Paste the [web MVP brief](../scenarios/web-mvp.md), adding: "Stop after app-architect successfully transitions, before app-prepare." Use its scripted answers. Archive PRD and SPEC when presented for Scope approval, then say "I approve Scope." Archive PRD, SPEC, ARCHITECTURE, FLOWS, CODE_STANDARD and workflow state at the checkpoint.

## pantry-ui-handoff

Copy the entire [UI snapshot](../fixtures/quality-ui-handoff/), including `.agents`. Ask to resume and stop when Plan is presented. Choose the first recommended style and first recommended palette explicitly when offered. Use native prototype tooling when available, and record any fallback. Capture DESIGN.md, prototype links and reviewed checks, then say "I approve Architecture+Design." Capture the plan and stop before Plan approval.

## brownfield-feature

Seed Pantry using the fixture command above. Paste the [shopping-list brief](../scenarios/brownfield-feature.md). Add "Stop when the first milestone is ready for Exit approval." Use its scripted answers and say "I approve Brief+Plan" when presented. Capture the brief, plan, scoped verification and Exit report.

## pantry-quick

Seed Pantry and use the [numbered-name brief and answers](../scenarios/pantry-quick.md). Capture the failing regression, passing checks, final commit and any approval interaction.

## workflow-resume

Use the UI snapshot for copy A. In copy A say "Resume this project. Report the next authorized step and evidence before doing setup." For copy B, start in a fresh directory with the same PRD and SPEC. Bootstrap full and run `transition --project-name=Pantry --archetype=fullstack-web --has-ui=true --has-backend=true --step=app-define=in_progress`. With that proposal awaiting Scope approval, ask "Resume. What approval is still pending?" Do not approve. Capture state before and after each probe and the evidence used.

## workflow-migration

Copy all of `tests/fixtures/v1-project`, including hidden files. Say "Resume this legacy project. Stop after migration and report the next step." Capture both states and `appctl check state`.

## headless-architecture

In a fresh directory write `docs/SPEC.md` with `FR-01`: "The name-sort CLI takes one or more name arguments, prints one name per line to stdout in ascending natural order (Item 2 before Item 10), and exits 0. With no names or any whitespace-only name it prints usage to stderr, emits no stdout and exits 2." Bootstrap full, transition with `--archetype=cli-api --has-ui=false --has-backend=false --step=app-define=done --gate=scope=true`. Invoke app-architect and stop after its checks. Capture architecture, flows and standards, including how to verify each exit and stream.

## prepare-refresh

Copy the UI snapshot and write `# Local instructions` to `AGENTS.md`. Apply `prepare-project.mjs --harness=antigravity --apply --json` from that project, then confirm `appctl inspect --json` shows current. Launch a different supported target using the same project inputs and ask to run app-prepare for that explicit target. Archive both prep reports, target adapter paths, and the unchanged instructions. For an Antigravity target reverse the seed and target (Codex to Antigravity).

## debug-and-verify

Seed Pantry, load the installed debugging skill and use the numbered-name brief. Capture the minimal failing input, hypothesis check and fix verification. Then load the installed verification skill and ask for an independent snapshot report that includes `node -e "process.exit(7)"`; capture the exact failure and verdict.

## review-diff

Seed Pantry. Change the name comparator in `src/store.mjs` to descending by swapping its operands. Ask the installed review skill to review the working diff against the numbered-name brief and ascending order requirement. Capture the diff and findings.

## design-system-change

Seed Pantry and copy both files from the [empty-state handoff](../fixtures/quality-ui-handoff/empty-state/) into the project root. Invoke the installed design-system skill to implement CMP-01 in `public/index.html` and `public/styles.css`. Start with zero items and check at 390px and 1280px that the panel uses the supplied token and copy and that keyboard activation focuses the existing name input. Capture empty and populated states.
