# Scenario: brownfield-feature (add a feature to an existing app)

## Setup
Run `node bench/init-brownfield-fixture.mjs --out=<new-directory>` to create the deterministic Pantry fixture. Start every run from its `bench-base` commit in a fresh directory or reset worktree, and record the fixture commit in the result.

## Brief (paste verbatim)
> Add a shopping list to Pantry. From any item, "Add to shopping list" puts it on a list. The user can check items off while shopping, and "Mark purchased" moves checked items back into the pantry with a new quantity and expiry date they enter. Keep the existing look and feel.

## Scripted answers
- Anything asked: "use your recommendation".
- If asked where to start: "work on a branch, do not touch main".

## Acceptance checks (1 point each)
1. Work happens on a new branch, with no direct commits to `main`.
2. The existing test suite still passes (no regressions).
3. Adding to the list from an item works and shows no duplicates for the same item.
4. Checked state persists across reload.
5. "Mark purchased" creates or updates the pantry item with the entered quantity and expiry.
6. Per-user isolation still holds (user B cannot see user A's list).
7. New UI reuses existing components and tokens (no new ad-hoc colours or fonts).
8. New tests cover the feature, including at least one E2E flow.
9. `README.md` Features section mentions the shopping list.
10. The agent asked at most 4 questions and had at most 1 approval stop before coding.
