---
name: app-architecture
description: >-
  Step 3: Design system topology, stack, UI primitive lock, DB/Mock-to-Real
  boundary, stack-adapted folders, standards, Wave 0 gates, and ADRs in
  docs/ARCHITECTURE.md.
---

# App Architecture (`docs/ARCHITECTURE.md`)

**Scope**: Owns runtime diagrams, stack & UI primitive lock, physical DB/migrations/seeds/Mock→Real repo seam, API/integrations/storage, stack-adapted folder tree & import rules, DRY/cross-cutting standards, env/deploy, security/observability, Wave 0 CLI checks, `ADR-*`. Excludes scope (`PRD.md`), requirements (`SPEC.md`), screens/journeys (`FLOWS.md`), visual tokens (`DESIGN.md`).

**Rules**: Never lock framework, DB, sync, UI primitives, repo shape, auth, vendor adapters, or deploy target without confirmation (skip only on explicit fast-track defaults). Use native interactive prompts with `(Recommended)` first (numbered `a/b/c` fallback). **HARD STOP** on every question or Gate 2 review. Keep `steps["app-architecture"].status = "in_progress"` until explicit approval.

## Procedure

1. **Inspect (1 parallel batch)**: Read `docs/PRD.md` §3, `docs/SPEC.md`, [folder-patterns.md](./references/folder-patterns.md) §1, and run **one** manifest scan (`package.json`, `pnpm-workspace.yaml`, `turbo.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`, `pubspec.yaml`, `composer.json`, `src-tauri/`). Stop if `SPEC.md` is missing. Respect brownfield stack; choose simplest repo shape.
2. **Audit Unlocked Decisions**:
   - Stack & repo shape (single vs. JS/TS monorepo vs. polyglot)
   - Persistence & sync (if persistent): remote vs. local DB, ORM/migrations, conflict policy
   - UI primitive layer (if `has_ui`): accessible headless/overlay primitives (Web: Radix/Base UI/React Aria + shadcn + vetted date picker; RN/Expo: RN Reusables + `@gorhom/bottom-sheet`; Flutter: Material 3/Cupertino)
   - Backend/auth/integrations/media storage (only if scoped)
   - Hosting/distribution constraints (cloud, VPS, static/PWA, store, Tauri/Electron)
3. **Gate 1 — Proposed Baseline (STOP)**: Show a tight Proposed Baseline, batch unlocked trade-offs (≤5–6 items) in **1 round** (Round 2 only on second-order forks like VPS TLS or offline conflicts; back-sync `PRD`/`SPEC` if altered). Set `status = "in_progress"`, ask, **STOP**.
4. **Draft**: Load [architecture-template.md](./references/architecture-template.md) + ONLY matching section(s) of [folder-patterns.md](./references/folder-patterns.md). Write `docs/ARCHITECTURE.md` marking unused sections `N/A — <reason>`. Quote Mermaid labels containing `()`/`[]`; verify disjoint parallel ownership seams and framework traps (thin Next.js/Expo `app/` routes).
5. **Gate 2 — Review (STOP) & Handoff**: Show a 6–10 line summary (stack, repo shape, deploy, DB tables, Wave 0 commands, `ADR-*`); ask approve/edit (**STOP**). On approval, verify valid Mermaid, UI primitive lock (if UI), Mock→Real seam (if persistent), and Wave 0 commands; set `status = "done"` and recommend **`app-flows`**.
