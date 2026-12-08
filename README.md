# BunPop Store Manager

Fresh standalone React + Vite starter for BunPop, designed mobile-first for Android counter use.

## Confirmed menu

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

## Included in this starter
- Mobile-first order entry and cart
- Customer name field
- Expense entry form
- Supabase browser client configuration through environment variables
- PWA manifest and Netlify SPA redirect
- Orders are recorded as payment pending; this does not confirm payment

## Run locally
1. Install Node.js LTS.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Set the existing Supabase project URL and a publishable/anon key.
5. Run `npm run dev`.

## Deployment
Build command: `npm run build`
Publish directory: `dist`

## Important production work still required
- Secure admin authentication and tested row-level security policies
- Server-side reward engine preserving the owner's exact rules
- Atomic order + order-item save (currently separate inserts; use a database RPC before production)
- Payment verification before marking an order paid
- Dashboard/report queries, date filters, CSV export and A4 reporting
- 58mm receipt and amount-prefilled UPI QR
- PWA icons, service worker/offline strategy and Android install testing
- Product image assets need to be committed under `public/images/`; the previously shared starter ZIP contains the original BunPop poster and extracted menu photos

## Security
Never place a Supabase service-role or secret key in browser code. Use only a publishable/anon key with correctly configured RLS. Do not expose private special-customer names in the customer UI. Reward decisions must be made server-side.
