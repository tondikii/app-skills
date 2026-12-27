# Tech Stack Guide

## Selection Pipeline
1. **Extract constraints:** classify PRD/SPEC requirements, targets, budget, and brownfield commitments (price migrations for existing stacks).
2. **Smallest topology:** end-user surface, data authority, trust boundaries, background work.
3. **Shortlist & rank:** pick matching recipe + 1 alternative per costly fork; reject constraint failures; mark unknowns `Pending` (Wave 0/task proof). Present rec, alternative, tradeoff, downside, pending proofs.

Verify before locking: **Surface** (indexability, offline, store, OS matrix, a11y primitives) · **API** (consumers, skew, trust boundaries, scaling) · **Data/identity** (local vs remote, tenant, retention, backup, conflicts) · **Execution** (drivers, native modules, limits, secrets, migrations, signing, rollback) · **Cost** (storage, compute, egress, builds, fees, owner).

## Stack Catalog *(open matching file only)*
- Web/mobile/UI primitives: [stack-surfaces.md](stack-surfaces.md)
- Backend/DB/ORM: [stack-data.md](stack-data.md)
- Auth/billing/email: [stack-integrations.md](stack-integrations.md)
- Testing/CI/ops: [stack-operations.md](stack-operations.md)
- Desktop/CLI: [stack-headless.md](stack-headless.md)
- Starting recipes: [stack-recipes.md](stack-recipes.md)

## Recording & Proofs
In `docs/ARCHITECTURE.md`: version/range, req link, `Verified` (evidence) or `Pending` (proof stage) per active layer; unused `N/A - <reason>`. Log costly forks as `ADR-*`. Baseline proofs in Wave 0; feature proofs in owning task. Emit `docs/CODE_STANDARD.md` (greenfield) or link existing docs (brownfield) via [code-standard-guide.md](code-standard-guide.md).
