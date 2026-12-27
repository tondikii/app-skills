# Pantry architecture

## ADR-01 - Screen-owned draft (FR-01, NFR-01)
The edit view owns an in-memory name and quantity draft until navigation or success. The authenticated API validates values, scopes lookup by owner and item ID, then updates that row atomically. It returns 404 for foreign IDs, 422 for invalid values and 503 for transient failure before persistence. A 503 leaves the draft intact and clears the saving state. Retry submits the same draft to the same item endpoint.

Wave 0: stub a first 503 and second success, verify one final update, retained input and keyboard retry; probe a foreign ID for 404.
