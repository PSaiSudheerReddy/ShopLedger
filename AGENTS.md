# ShopLedger agent instructions

## Stack
Node.js, Express and body-parser serve a vanilla HTML/CSS/JavaScript UI.
`lib/store.js` synchronously reads and writes `data/db.json`; `config.js` holds configuration.

## Module map
- `routes/products.js`: product catalog and active coupons.
- `routes/orders.js`: order listing, creation, lookup and cancellation.
- `routes/customers.js`: customers and Khata settlements.
- `routes/reports.js`: dashboard, GST reconciliation, pricing preview and export.
- `lib/coupons.js`: coupon normalization, validation and discounts.
- `lib/dates.js`: date formatting, normalization and fiscal year.
- `lib/inventory.js`: product lookup, stock checks, reservation, release and summary.
- `lib/invoice.js`: invoice calculations and printable HTML.
- `lib/ledger.js`: customer balances, Khata charges, reversals and settlements.
- `lib/orders.js`: order creation, lookup, cancellation and filtered listing.
- `lib/pricing.js`: subtotal, discounts and GST-inclusive totals.
- `lib/reports.js`: dashboard summary and invoice reconciliation.
- `lib/store.js`: JSON persistence, structure defaults and audit log.
- `lib/tax.js`: GST rate resolution and CGST/SGST split.

## Commands
- Start: `node server.js` (ask before starting a server).
- Run Node's test runner: `node --test`; use only tests isolated from the real data file.
- `npm test` is currently a failing placeholder, not a test suite.

## Rules
1. Write characterization tests before changing behavior.
2. Change only the modules covered by the ticket, plus necessary tests.
3. Tests must never read or write `data/db.json`; use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket
Order history sorting and date filtering are broken; Khata settlements can corrupt balances.
Allowed production files: `lib/orders.js` (list only), `lib/dates.js`, `lib/ledger.js`, and `routes/customers.js`.
