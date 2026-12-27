# Pantry flows

## Screen inventory

| ID | Screen | Route | Priority | Requirements |
| --- | --- | --- | --- | --- |
| SCR-01 | Inventory | /items | Core | FR-01 |
| SCR-02 | Item detail | /items/:id | Core | FR-01 |
| SCR-03 | Edit item | /items/:id/edit | Core | FR-01, NFR-01 |

## FLW-01 - Retry a failed save (FR-01, NFR-01)
Owner enters SCR-01, chooses an item in SCR-02, then opens SCR-03. Enter Oats and quantity 3. Save disables repeat submission while pending. Simulate 503; announce ?Could not save. Retry.? and keep Oats and 3 in the form. Tab to Retry and activate with Enter. On success return to SCR-02 with Oats and 3. Verify the stored item changed once.
