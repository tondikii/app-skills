# Code Standard Guide

Assembles standalone `docs/CODE_STANDARD.md` (greenfield) or integrates existing repo conventions (brownfield). Every rule uses RFC-2119 keywords (`MUST`/`MUST NOT`/`SHOULD`/`MAY`) tagged `[enforced]` or `[review]`.

## Workflow

1. **Inventory** `docs/ARCHITECTURE.md` plus existing configs/docs. On **brownfield**, preserve and link existing standards instead of overwriting; flag drift.
2. **Select active modules** via the trigger table below. Tie checks to the owning layer and architecture boundary. For each pending rule, name the Wave 0 check or task that will confirm it.
3. **Assemble** (greenfield) from [code-standard-template.md](code-standard-template.md) via `build-code-standard.mjs` (or manual adaptation), replacing skill-relative links so `appctl check links` passes. Log deviations in §5 and mark unused layers `N/A - <reason>`.
4. **Link SSOT docs:** `docs/ARCHITECTURE.md` §8 -> `docs/CODE_STANDARD.md` (plus critical overrides only), and link from `AGENTS.md`.
5. **Wire Wave 0 CI** from [code-standard-enforcement.md](code-standard-enforcement.md); prove each structural guard with one allowed and one rejected fixture.
6. **Apply in edits/reviews:** read owning sections first, run automated checks, verify `[review]` criteria, fix violations at the source.

## Layer Trigger Table

| Layer | Module | When |
| --- | --- | --- |
| Template, global rules, size caps | [code-standard-template.md](code-standard-template.md) | Greenfield |
| Web SPA / MPA / fullstack UI | [code-standard-frontend.md](code-standard-frontend.md) | Web UI |
| Mobile (RN/Expo, Flutter, native) | [code-standard-mobile.md](code-standard-mobile.md) | Mobile UI |
| API, server actions, workers, realtime | [code-standard-backend.md](code-standard-backend.md) | Server/API |
| SQL, NoSQL, device SQLite | [code-standard-database.md](code-standard-database.md) | Persistent DB |
| Unit, integration, contract, E2E | [code-standard-testing.md](code-standard-testing.md) | Always |
| Matrix, lint guards, CI, fixture proof | [code-standard-enforcement.md](code-standard-enforcement.md) | Always |
| Desktop, CLI, AI/LLM | [code-standard-extra-runtimes.md](code-standard-extra-runtimes.md) | Conditional |

Companions: [security-and-privacy.md](security-and-privacy.md) · [domain-edge-cases.md](domain-edge-cases.md) · [platform-checklists.md](../../app-execute/references/platform-checklists.md) · [git-safety.md](../../app-execute/references/git-safety.md).
