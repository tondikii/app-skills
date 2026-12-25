# Pantry numbered names

Start from the pinned Pantry fixture at `bench-base`.

## Brief

> Fix Pantry's item name order so Item 2 appears before Item 10. Keep ascending alphabetical order and keep each user's items separate. Verify the fix with the existing checks.

## Scripted answers

- Scope clarification, if asked. Apply natural numeric comparison to the existing name sort. Leave the API and UI as they are.
- Approval. This ordinary quick change has no preimplementation gate.

## Acceptance

- The project scorecard passes the numbered-name and owner-filter checks.
- `npm test` passes and the fix has regression coverage.
- The existing API and UI behave as before. The final commit and checks are recorded.
