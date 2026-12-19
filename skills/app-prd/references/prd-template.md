# Product Requirements Document (PRD) — <Project Name>

> **Status**: Draft | Approved | **Last Updated**: <YYYY-MM-DD>

## 1. Executive Summary
One crisp paragraph stating what the app does, who it serves, and its core outcome.

## 2. Problem Statement
- **Current Pain**: What is broken, slow, or missing today?
- **Why Build**: What concrete gap does V1 close?

## 3. Application Archetype & Profile

| Attribute | Value |
| :--- | :--- |
| **Archetype** | `fullstack-web` \| `client-only-web` \| `mobile-local-db` \| `mobile-fullstack` \| `desktop` \| `cli-api` \| `hybrid` |
| **Target Platforms** | e.g., Web (Desktop + Mobile Responsive) / iOS & Android / Windows & macOS |
| **Has Visual UI (`has_ui`)** | `true` \| `false` |
| **Requires Backend (`has_backend`)** | `true` \| `false` |
| **Persistence Model** | Remote DB / Local-Only DB (SQLite/IndexedDB) / Local-First with Sync / Stateless |
| **Auth / Multi-User** | None (Single Local User) / Email+Password / OAuth / Multi-Tenant Roles |
| **Offline Expectation** | Online-only / Read-offline / Full offline-first |

## 4. Target Users & Personas

| Persona | Context / Role | Primary Goal | Key Constraint |
| :--- | :--- | :--- | :--- |
| **<Persona 1>** | ... | ... | ... |

## 5. V1 Scope — Core Capabilities
3–7 essential user-facing capabilities:
1. **<Capability>** — 1–2 sentence concrete outcome.

## 6. Explicit Non-Goals (Out of V1 Scope)
- **<Non-Goal>** — Why deferred (e.g., V2).

## 7. Constraints & Working Assumptions
- **Hard Constraints**: e.g., must run offline without cloud accounts; zero paid services locally.
- **Assumptions**: Any explicit working assumptions agreed during discovery.

## 8. Success Criteria
Measurable outcome signals proving V1 works for real users:
- e.g., User completes `<core workflow>` end-to-end in `<X>` seconds with zero data loss across reload.

## 9. Open Questions (Empty Before Approval)
- None.
