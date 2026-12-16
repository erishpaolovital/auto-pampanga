# Auto Pampanga: notes for agents

- Phase 0 scope: San Fernando, Pampanga; cars only; five categories (see db/seed.sql). Keep `vehicle_type` in every model so motorcycles can be added later.
- Data sources allowed: Google Places API, the shop's own Facebook page, field visits, owners. Never scrape Google Maps.
- A listing is "verified" only with a field visit in the last 6 months (`shops.last_verified_at`).
- Do not send any message to a shop owner or a driver without the project owner's approval.
- User-facing copy: plain English, with Tagalog versions for shop outreach. Prices in pesos (₱).
- Stack: Next.js (App Router, TypeScript) on Vercel, Supabase Postgres + storage.
