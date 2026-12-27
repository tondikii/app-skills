# Pantry edit recovery

A household member correcting an owned pantry item's quantity needs to finish the edit after an interrupted save without retyping it. V1 covers inventory, detail and recovery of a draft while the edit screen stays open. Offline editing and retention after reload are deferred.

Success: during a forced first-save failure, every entered value survives and the retry updates the item once. Owners can open only their own items. See [FR-01 and NFR-01](SPEC.md) for the associated behavior and keyboard checks.
