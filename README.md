# BunPop Store Manager

A fresh standalone React + Vite starter for BunPop. Built mobile-first for the counter.

## Menu data preserved

### Cream buns
- Pista Kunafa — ₹149
- Blueberry — ₹119
- Red Velvet — ₹119
- White Chocolate — ₹99
- Chocolate — ₹99

### POP combos
- 4 Standard Pops — ₹99
- 3 Standard + 1 Pistachio — ₹119
- 2 Standard + 2 Pistachio — ₹129
- 4 Pistachio Pops — ₹169

## Current starter features
- Mobile-first order entry and cart
- Customer name field
- Expense entry form
- Supabase client wiring using environment variables
- Orders are saved as payment pending; this does not confirm payment

## Local development
1. Install Node.js LTS.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Set the existing Supabase project URL and a publishable/anon key.
5. Run `npm run dev`.

## Important security and completion notes
- Never put a Supabase service-role or secret key in the browser.
- Before production, configure and test admin authentication and row-level security policies.
- Reward calculation must be implemented server-side and must preserve the owner's existing rules. This starter does not yet implement reward payouts or probabilities.
- Payment status must only become paid after a verified payment process.
- Dashboard and reports, exports, 58mm receipt/UPI QR, PWA install setup, automated tests and deployment remain to be completed.
- Product image assets will be added in a following commit.
