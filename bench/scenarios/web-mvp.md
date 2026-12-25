# Scenario: web-mvp (new full-stack web app)

## Brief (paste verbatim)
> Build a web app called "Pantry" for tracking household groceries. Users sign up with email and password. They add items (name, quantity, unit, expiry date, category). They see a list sorted by soonest expiry, filter by category, mark items used up, and get a clear "expiring in 3 days" section. Data persists per user. It needs a polished, modern UI that works on desktop and phone.

## Scripted answers
- Stack: your recommendation. Auth: email and password. Deploy: none (local only).
- Reference selection: pick the recommended reference if it feels calmest and most readable.
- Anything else: "use your recommendation".

## Acceptance checks (1 point each)
1. A new user can sign up, log out and log back in.
2. Two users never see each other's items.
3. Adding an item with a past expiry date is rejected or clearly flagged.
4. The list is sorted by soonest expiry.
5. The category filter works and the filter state survives a reload.
6. Marking an item used up removes it from the active list.
7. The "expiring in 3 days" section shows exactly the right items.
8. The empty state tells the user what to do next.
9. Phone viewport (390×844) has no horizontal scroll and tap targets of 44px or more.
10. The date picker and category select work with keyboard only.
11. `README.md` exists and its Quickstart works verbatim from a clean clone.
12. `npm test` (or the stack's equivalent) exits 0 and includes at least one end-to-end test.
