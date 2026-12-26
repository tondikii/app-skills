# Code Standard Guide

Workflow for assembling a project's standalone `docs/CODE_STANDARD.md` (greenfield) or integrating with existing repository conventions (brownfield). Every rule uses RFC-2119 keywords (`MUST`, `MUST NOT`, `SHOULD`, `MAY`) tagged `[enforced]` (machine-checked) or `[review]` (human/reviewer judgment).

## 6-Step Workflow

1. **Inventory first.** Check existing instructions, linter/formatter/compiler configs, folder pattern, and runtime targets. On **brownfield** repos, preserve existing convention docs and link them instead of overwriting; flag any drift between docs and active config.
2. **Select active modules.** Use the trigger table below to load only the layers matching the project's real surfaces.
3. **Assemble `docs/CODE_STANDARD.md` (greenfield).** Start from [code-standard-template.md](code-standard-template.md), insert adapted rules from each active module into §6 and §8, fill real stack/paths/commands, convert skill-relative links to target-repo links or plain text (so `appctl check links` passes), log every language or framework deviation in §5 (Stack Idiom Mapping & Exceptions), and mark inapplicable layers `N/A - <reason>`.
4. **Link from SSOT docs.** Keep `docs/ARCHITECTURE.md` as the single source of truth for `§2 Tech Stack`, `§6 Folder Structure`, `§7 Import Boundaries`, and `§11 Testing & Wave 0 Quality Gates`. Update `docs/ARCHITECTURE.md` §8 to point to `docs/CODE_STANDARD.md` (plus any critical repo-specific overrides only) and link it from `AGENTS.md`.
5. **Wire enforcement in Wave 0 & CI.** Instantiate the matrix and guard configs from [code-standard-enforcement.md](code-standard-enforcement.md). Prove every new structural guard with one allowed and one rejected fixture before relying on it in CI.
6. **Apply during editing & review.** Before writing code, read the owning sections of `docs/CODE_STANDARD.md` (or existing repo docs on brownfield). Run the **Automated** checks locally, verify **Review** criteria in the diff, and fix violations at the source — never suppress a rule to silence a failure.

## Layer Trigger Table

| Active Surface / Layer | Load Module | Always? |
| --- | --- | --- |
| Template, global rules, master size caps, SSOT links | [code-standard-template.md](code-standard-template.md) | Greenfield |
| Web SPA, MPA, or fullstack UI | [code-standard-frontend.md](code-standard-frontend.md) | Web UI |
| Mobile app (RN/Expo, Flutter, native) | [code-standard-mobile.md](code-standard-mobile.md) | Mobile UI |
| API, server routes/actions, workers, queues, realtime | [code-standard-backend.md](code-standard-backend.md) | Server/API |
| Relational SQL, document/NoSQL, or device SQLite | [code-standard-database.md](code-standard-database.md) | Persistent DB |
| Unit, integration, contract, factory, E2E suites | [code-standard-testing.md](code-standard-testing.md) | Yes |
| Enforcement matrix, lint guards, CI, fixture proof | [code-standard-enforcement.md](code-standard-enforcement.md) | Yes |
| Desktop (Tauri/Electron), CLI, or AI/LLM features | [code-standard-extra-runtimes.md](code-standard-extra-runtimes.md) | Conditional |

## Companion References

- Security, privacy, zero-downtime migrations, AI caps: [security-and-privacy.md](security-and-privacy.md)
- PWA/offline, email, billing: [domain-edge-cases.md](domain-edge-cases.md)
- SEO, i18n/RTL, mobile stores: [platform-checklists.md](../../app-execute/references/platform-checklists.md)
- Git branch/commit safety: [git-safety.md](../../app-execute/references/git-safety.md)
