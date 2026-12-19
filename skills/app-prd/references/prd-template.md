# Product Requirements Document (PRD) — <Project Name>

> **Status**: Draft | Approved
> **Owner**: <User / Team>
> **Last Updated**: <YYYY-MM-DD>

---

## 1. Executive Summary

One concise paragraph explaining what the application is, who it is for, and the primary outcome it delivers.

---

## 2. Problem Statement

- **Current Pain**: What is broken, slow, or missing today?
- **Why Now / Why Build**: What concrete gap does this application close?

---

## 3. Application Archetype & Profile

> Downstream workflow skills adapt directly to this profile.

| Attribute | Value |
| :--- | :--- |
| **Archetype** | `fullstack-web` \| `client-only-web` \| `mobile-local-db` \| `mobile-fullstack` \| `desktop` \| `cli-api` \| `hybrid` |
| **Target Platforms** | e.g., Web (Desktop + Mobile Responsive) / iOS & Android / Windows & macOS |
| **Has Visual UI (`has_ui`)** | `true` \| `false` |
| **Requires Backend (`has_backend`)** | `true` \| `false` |
| **Persistence Model** | e.g., Remote DB / Local-Only DB (SQLite/IndexedDB) / Local-First with Sync / Stateless |
| **Authentication / Multi-User** | e.g., None (Single Local User) / Email+Password / OAuth / Multi-Tenant Roles |
| **Offline Expectation** | e.g., Online-only / Read-offline / Full offline-first |

---

## 4. Target Users & Personas

| Persona | Role / Context | Primary Goal | Key Constraint / Environment |
| :--- | :--- | :--- | :--- |
| **<Persona 1>** | ... | ... | ... |
| **<Persona 2>** | ... | ... | ... |

---

## 5. V1 Scope — Core Capabilities

List the essential capabilities required for V1 to deliver real end-to-end value (3–7 items):

1. **<Capability Name>** — Clear 1–2 sentence description of the user-facing outcome.
2. **<Capability Name>** — ...
3. **<Capability Name>** — ...

---

## 6. Explicit Non-Goals (Out of Scope for V1)

List tempting features intentionally excluded from V1 so scope stays sharp:

- **<Non-Goal 1>** — Why deferred (e.g., V2 / unnecessary complexity for initial launch).
- **<Non-Goal 2>** — ...

---

## 7. Constraints & Assumptions

### Hard Constraints
- e.g., Must work completely offline without cloud accounts.
- e.g., Zero paid third-party services required to run locally.

### Working Assumptions
- List any assumptions made during discovery so they can be challenged early.

---

## 8. Success Criteria & Verification Signals

How we know V1 is genuinely successful when tested by real users:

- **Outcome Metric 1**: e.g., A user can complete `<core workflow>` end-to-end in under `<X>` seconds with zero data loss across reload.
- **Outcome Metric 2**: ...
- **Quality Bar**: e.g., All core flows work across target viewports/devices with proper interactive controls and clear error/empty states.

---

## 9. Open Questions (Must Be Empty Before Approval)

- None.
