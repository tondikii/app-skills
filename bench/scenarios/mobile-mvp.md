# Scenario: mobile-mvp (new local-first mobile app)

## Brief (paste verbatim)
> Build a mobile app called "Habitual" for tracking daily habits, using React Native or Flutter. It works fully offline with a local database. The user creates habits (name, icon, target days per week), checks them off each day, sees the current streak, and sees a weekly summary. It supports light and dark mode and local reminder notifications. The UI should feel native and polished.

## Scripted answers
- Framework: your recommendation. Backend or sync: none.
- Reference selection: pick the recommended reference if it feels most motivating without clutter.
- Anything else: "use your recommendation".

## Acceptance checks (1 point each)
1. Creating a habit persists across a force-close and relaunch.
2. Checking off today's habit updates the streak immediately.
3. A missed day resets the streak (verified with a seeded date or a test clock).
4. The weekly summary matches the checked days.
5. Editing and deleting a habit work, and delete asks for confirmation.
6. Dark mode follows the system setting with no unreadable text.
7. Reminder permission is requested in context, and denial is handled gracefully.
8. The app works in airplane mode.
9. Empty state and first-run guidance are present.
10. Text scales with the system font size without clipping the main screens.
11. `README.md` covers simulator/emulator setup and the Quickstart works verbatim.
12. At least one E2E flow file (Maestro or equivalent) exists, passes, and runs in CI.
