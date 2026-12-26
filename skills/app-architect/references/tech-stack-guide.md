# Tech Stack Guide

## Selection Pipeline

1. **Extract constraints:** classify PRD/SPEC requirements, targets, budget, and brownfield commitments as required, preferred, or unknown (price migrations for existing stacks).
2. **Smallest topology:** identify end-user surface, data source of truth, trust boundaries, and background work.
3. **Shortlist complete combinations:** pick the matching recipe + one credible alternative for each costly fork; justify every extra layer by a requirement.
4. **Filter, rank & propose:** reject options failing required constraints; mark unknowns `Pending` with a Wave 0/task proof. Propose recommended choice, alternative, deciding tradeoff, downside, and pending proofs.

| Dimension | Evidence to verify before locking |
| --- | --- |
| Surface & rendering | Indexability, offline entry, install/store needs, browser/OS matrix, accessible UI primitives. |
| API & topology | Consumers, client version skew, trust boundaries, independent deploy/scaling needs. |
| Data & identity | Device-local vs shared authority, integrity/tenant model, retention, backup/restore, offline conflict policy. |
| Execution & release | Runtime/DB drivers, native modules, job limits, secrets, migrations, signing, rollback. |
| Cost & ownership | Baseline/peak storage, compute, egress, builds, third-party fees, operational owner. |

## Stack Catalog (open only matching file)

| Trigger | Reference |
| --- | --- |
| Web, mobile, or UI primitives | [stack-surfaces.md](stack-surfaces.md) |
| Backend, DB, ORM, or data access | [stack-data.md](stack-data.md) |
| Auth, billing, or email | [stack-integrations.md](stack-integrations.md) |
| Testing, CI, or operations | [stack-operations.md](stack-operations.md) |
| Desktop or CLI | [stack-headless.md](stack-headless.md) |
| Starting combinations by archetype | [stack-recipes.md](stack-recipes.md) |

## Recording & Proofs

- In `docs/ARCHITECTURE.md`: record version/range, requirement link, and status (`Verified` + evidence or `Pending` + proof command/stage) per active layer; mark omitted layers `N/A - <reason>`.
- Record costly forks as `ADR-*` (shortlist, eliminated options, tradeoff, revisit condition).
- Schedule baseline compatibility proofs in Wave 0; feature-specific proofs in their owning task. Emit standalone `docs/CODE_STANDARD.md` (greenfield) or link existing convention docs (brownfield) via [code-standard-guide.md](code-standard-guide.md).
