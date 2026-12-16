# Auto Pampanga

A directory of car repair and service shops in Pampanga. Each shop is checked in person, and drivers can ask shops for quotes.

Phase 0 covers **San Fernando** and **cars only**, from January to early April 2027. The full plan is in the project roadmap doc.

## What's here

| Path | What it is |
| --- | --- |
| `db/schema.sql` | Postgres (Supabase) schema: shops, visits, photos, prices, claims, quote requests |
| `db/seed.sql` | San Fernando barangays, the five v1 categories, and common services |
| `src/app/visit` | Field visit form, used on a phone at each shop |
| `docs/` | Field and outreach playbooks |

## Listing states

- **Listed**: found through the Google Places API, not visited yet.
- **Verified**: visited in person within the last 6 months.
- **Claimed**: the owner has confirmed the listing and can edit it.

## Rules

- Shops come only from the official Google Places API, our own visits, and owners. Google Maps is never scraped.
- Personal data follows the Data Privacy Act (RA 10173): drivers give consent on the quote form, and data is kept only as long as needed.
- Nothing is sent to a shop or a driver without the owner's approval during Phase 0.

## Setup

1. Create a Supabase project. In its SQL editor, run `db/schema.sql`, then `db/seed.sql`.
2. In Supabase Storage, create a public bucket named `shop-photos`.
3. Copy `.env.example` to `.env.local` and fill in the Supabase URL, the service role key, and a field passcode.
4. `npm install`, then `npm run dev`, and open http://localhost:3000/visit.

For production, deploy to Vercel and add the same environment variables there.
