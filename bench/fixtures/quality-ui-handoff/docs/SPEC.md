# Pantry requirements

## FR-01 - Edit an owned pantry item
From inventory, a signed-in owner can open an item and edit its name and quantity. Only a nonblank name and a nonnegative integer quantity can be submitted. On a transient save failure, the visible error offers retry and both typed values stay intact. Persisted data stays unchanged until a successful save. Retrying updates the existing item once and shows its new values. Nonowners receive 404 with no item fields.

## NFR-01 - Keyboard access
The owner can edit and retry with the keyboard. Focus is visible and failure is announced through a live region.
