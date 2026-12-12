# Pinka — Dapitan Food Finder 🌸

Restaurant discovery for Dapitan City, Zamboanga del Norte. No database, no auth, no ordering.
Restaurants come from **OpenStreetMap** (free, no API key). The pink map uses the **Google Maps JavaScript API**.

## Setup
1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` — Maps JavaScript API key, restricted by HTTP referrer.
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` — digits only with country code, e.g. `639XXXXXXXXX`.
3. `npm run dev` → http://localhost:3000 (restart after editing `.env.local`).

## How discovery works
- `GET /api/places` asks the Overpass API for restaurants, fast food, cafés, food courts, ice cream shops, and bakeries inside Dapitan City's real OSM administrative area. Results are cached 10 minutes in memory.
- `GET /api/boundary` returns the city outline (from OSM) that the map draws in pink.
- Open/closed is calculated from each place's `opening_hours` tag, using Manila time. Places without hours show "Hours unavailable" and are never counted as open.

## Limits to know
- No ratings, reviews, or photos (OSM doesn't have them). Many small eateries may be missing or lack hours, so coverage depends on local mappers.
- Improve it by adding or fixing places on openstreetmap.org (name, `amenity`, `cuisine`, `opening_hours`).
- Attribution is required by the OSM license and is already shown in the UI.
- Overpass is a shared free service; the built-in cache keeps usage light.
