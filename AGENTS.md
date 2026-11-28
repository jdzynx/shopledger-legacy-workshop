# ShopLedger contributor notes

ShopLedger is a small Express app for POS orders, inventory, customer Khata credit, and reports. The browser UI is in `public/`; API handlers are in `routes/`; business logic is in `lib/`. `lib/store.js` reads and writes the shop's records in `data/db.json`.

## Tests

- Run the test suite with `npm test` (Node's built-in test runner; no server is started).
- Use isolated in-memory fixtures for tests that need store-shaped data.
- **Never modify, rewrite, seed, or reset `data/db.json` from tests.** Keep test setup and cleanup away from that file.

## Date and Khata rules

- Stored order dates use `DD/MM/YYYY`. Compare and sort them chronologically by converting to a sortable year-month-day key; date-picker inputs may arrive as `YYYY-MM-DD` and must be handled consistently.
- Khata opening balance, billed amount, and settled amount may be numeric strings. Convert each to a number before adding or subtracting; calculate balance as opening balance + total billed - total settled.
