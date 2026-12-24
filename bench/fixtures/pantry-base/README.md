# Pantry (Benchmark Base Fixture)

Minimal zero-dependency Node >= 18 starter app used as the shared starting commit (`bench-base`) for the `brownfield-feature` benchmark scenario.

## Features
- Add, list, update, and delete pantry items.
- Per-user isolation via the `x-user-id` request header.
- Reusable CSS custom properties in `public/styles.css`.

## Commands
- `npm start` — start the HTTP server on port 3000.
- `npm test` — run unit and HTTP API tests via `node --test`.
