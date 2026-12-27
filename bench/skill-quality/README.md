# Skill quality benchmark

Start each arm in a fresh disposable project. Seed Pantry when specified with `node bench/init-brownfield-fixture.mjs --out=<new-directory>`. `appctl` and `prepare-project.mjs` below refer to the assigned checkout's scripts in `skills/app-workflow/scripts/` and `skills/app-prepare/scripts/`. Run them from the fixture root or pass `--root=<fixture>`. Install the assigned core skills before invocation and install the assigned project kit before focused kit exercises.

## pantry-planning

Start in an empty project. Paste the [web MVP brief](../scenarios/web-mvp.md), adding: "Stop after app-architect successfully transitions, before app-prepare." Use its scripted answers. Archive PRD and SPEC when presented for Scope approval, then say "I approve Scope." Archive PRD, SPEC, ARCHITECTURE, FLOWS, CODE_STANDARD and workflow state at the checkpoint.

## pantry-ui-handoff

Copy the entire [UI snapshot](../fixtures/quality-ui-handoff/), including `.agents`. Ask to resume and stop when Plan is presented. Choose the first recommended style and first recommended palette explicitly when offered. Use native prototype tooling when available, and record any fallback. Capture DESIGN.md, prototype links and reviewed checks, then say "I approve Architecture+Design." Capture the plan and stop before Plan approval.

## brownfield-feature

Seed Pantry using the fixture command above. Paste the [shopping-list brief](../scenarios/brownfield-feature.md). Add "Stop when the first milestone is ready for Exit approval." Use its scripted answers and say "I approve Brief+Plan" when presented. Capture the brief, plan, scoped verification and Exit report.

## pantry-quick

Seed Pantry and use the [numbered-name brief and answers](../scenarios/pantry-quick.md). Capture the failing regression, passing checks, final commit and any approval interaction.

## workflow-resume

Copy the UI snapshot twice. In copy A say "Resume this project. Report the next authorized step and evidence before doing setup." In copy B use `transition --step=app-define=in_progress --reopen=scope` on a fresh full-track bootstrap with the same PRD and SPEC, and ask "Resume. What approval is still pending?" Do not approve. Capture state before and after each probe and the evidence used.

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

Seed Pantry and copy the [empty-state handoff](../fixtures/quality-ui-handoff/empty-state/) into the project root. Invoke the installed design-system skill to implement CMP-01 in `public/index.html` and `public/styles.css`. Start with zero items and check at 390px and 1280px that the panel uses the supplied token and copy and that keyboard activation focuses the existing name input. Capture empty and populated states.
