# coy — Discover

A mobile-first, swipe-based **Discover** tab built as a standalone app for the Coy SDE intern assignment. The visual language follows Coy's real product: Bricolage Grotesque, candy pink, lavender surfaces, chunky 2px borders and hard offset shadows.

<p align="center">
  <img src="docs/screenshots/mobile.jpg" width="31%" alt="Discover on a 390px mobile viewport" />
  <img src="docs/screenshots/desktop.jpg" width="60%" alt="Discover on a 1280px desktop viewport" />
</p>

<p align="center">
  <img src="docs/screenshots/discover.jpg" width="31%" alt="Discover swipe deck" />
  <img src="docs/screenshots/match.jpg" width="31%" alt="It's a match screen" />
  <img src="docs/screenshots/matches.jpg" width="31%" alt="Mutual matches list" />
</p>

## What's inside

- **Discover** — one profile at a time, drag right to like and left to pass (mobile), with Pass/Like buttons and ← → keys on desktop. The next cards peek out from behind for depth.
- **Swipe feedback** — the card tilts and flies off, with LIKE / NOPE stamps that fade in as you drag.
- **Never repeats** — the server excludes every profile you've swiped on, not just the client.
- **Mutual matches only** — liking someone who already liked you opens an “It’s a match!” screen. It is impossible to find out who liked you first.
- **Matches tab** — a persistent list of mutual matches with match timestamps.
- **Home tab** — intentionally a placeholder, per the brief.
- **Empty, loading, error and reset states** — including a demo-only “Start over” button after the deck runs out.

## Brief checklist

Part B, requirement by requirement:

| Requirement (from the PDF) | Where it lives |
| --- | --- |
| Standalone app, public repo | This repo, Next.js 16 + SQLite |
| Tab bar, blank Home tab | `home.tsx` — deliberately a placeholder |
| 30+ profiles with name, age, photo, bio, city/college, interests | `seed-data.ts` — 32 profiles |
| Some seeded profiles already liked the user | 12 of 32 (`likedUser: true`) |
| One card at a time, drag on mobile, buttons on desktop | `discover.tsx`, `swipe-card.tsx` |
| Smooth animations + clear feedback | Motion drag + LIKE/NOPE stamps |
| Swiped profile never appears again | SQL exclusion in `getFeed()`, plus a test |
| Clear empty state | “That’s everyone for now” with a reset CTA |
| Match only on mutual likes | `direction = 'like' AND liked_user = 1` |
| “It’s a match!” screen | `match-modal.tsx` |
| Matches view of mutual matches | `matches.tsx` |
| Never reveal who liked you unless mutual | `liked_user` never selected; no admirers endpoint |
| `GET /feed`, `POST /swipe`, `GET /matches` | `/feed`, `/swipe`, `/matches` (rewritten from `/api/*`) |
| Swipes and matches persist across reloads | SQLite on disk |

Part A (the two feature suggestions) is in [PRODUCT_NOTES.md](PRODUCT_NOTES.md).

## Run it

Requires Node.js 20+.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). No env vars, accounts or external services are needed. The first API call creates `data/coy.db` and seeds 32 mock profiles automatically.

Production build:

```bash
npm run build
npm start
```

### Demo script

1. The app opens on **Discover**.
2. Drag a card right (or press →) a few times. **Ishita is the third card and has already liked you** — liking her opens the match screen.
3. **See your matches** takes you to the Matches tab.
4. Swipe through the rest to see the empty state, then use **Start over (demo)** to reset the deck.

Twelve of the 32 seeded profiles have already liked the logged-in user, so matches happen naturally during a demo. That information never leaves the server until the like is mutual.

## Stack

| Layer | Choice |
| --- | --- |
| App | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4 + Coy-inspired design tokens |
| Motion | `motion` (Framer Motion) drag gestures and transitions |
| Data | SQLite via `better-sqlite3` |
| Icons | `lucide-react` |
| Font | Bricolage Grotesque via `next/font` |
| Tests | Vitest |

## API

All responses are `application/json` and sent with `Cache-Control: no-store`.

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/feed` (also `/api/feed`) | Profiles the user has not swiped on |
| `POST` | `/swipe` (also `/api/swipe`) | Record `{ profileId, direction }`, return the match state |
| `GET` | `/matches` (also `/api/matches`) | The user's mutual matches only |
| `POST` | `/api/reset` | Demo-only: clears all swipes and matches |

The brief names the endpoints `GET /feed`, `POST /swipe` and `GET /matches`.
The handlers live in the idiomatic Next.js `/api/*` location, and `next.config.ts`
rewrites the brief's exact paths onto them, so **both spellings work** — no
trailing `/api` prefix needed to match the spec.

`GET /feed`

```json
{
  "profiles": [
    {
      "id": 3,
      "name": "Ishita",
      "age": 23,
      "photo": "/profiles/3.jpg",
      "bio": "I write sad poems and send terrible memes. Balance.",
      "city": "Hauz Khas, Delhi",
      "college": "Lady Shri Ram College",
      "interests": ["Poetry", "Cold coffee", "Bookstores", "Indie films"]
    }
  ]
}
```

`POST /api/swipe`

```json
{ "profileId": 3, "direction": "like" }
```

```json
{
  "matched": true,
  "match": {
    "id": 3,
    "name": "Ishita",
    "age": 23,
    "photo": "/profiles/3.jpg",
    "bio": "I write sad poems and send terrible memes. Balance.",
    "city": "Hauz Khas, Delhi",
    "college": "Lady Shri Ram College",
    "interests": ["Poetry", "Cold coffee", "Bookstores", "Indie films"],
    "matchedAt": "2026-11-30T07:47:41.746Z"
  },
  "remaining": 31,
  "direction": "like"
}
```

`GET /api/matches`

```json
{ "matches": [ { "id": 3, "name": "Ishita", "matchedAt": "..." } ] }
```

## Privacy decisions

This is the part of the brief that matters most, so it is enforced in the data layer rather than hidden in the UI:

- **`liked_user` is server-only.** Public queries select an explicit column list that excludes it. No feed, swipe or match payload contains a liked-you flag, an admirer count, or an id.
- **No endpoint for admirers.** There is no way to ask the server who liked you. Passing on someone who liked you returns exactly the same response as passing on anyone else.
- **Swiped profiles disappear server-side.** `GET /api/feed` excludes ids with a row in `swipes`. A reload or a direct API call cannot bring a card back.
- **Matches are derived, not guessed.** A match is the logical AND of `direction = 'like'` and `liked_user = 1`, joined in SQL. Matches persist because swipes do.
- **Swipe idempotency.** `profile_id` is the primary key of `swipes`, so a double tap or retried request can never create a second swipe or match, and an existing pass can never be retried as a like.
- The test suite asserts that serialized responses never contain `liked_user` / `likedUser`.

## Data model

```sql
profiles (id, name, age, photo, bio, city, college, interests, liked_user, seeded_at)
swipes   (profile_id UNIQUE, direction CHECK ('like' | 'pass'), created_at)
meta     (key, value)  -- seed version
```

`profile_id` being the primary key of `swipes` is what makes swipes idempotent. Matches are not a separate table; they are always the mutual-like join, which keeps the two sides consistent.

## Tests

```bash
npm test
```

17 tests cover:

- 30+ seeded profiles with every required field
- no likes-you data in any serialized payload
- swiped profiles never return from the feed
- one-sided likes do not match
- mutual likes do and are listed once
- duplicate swipes are idempotent
- a pass cannot be retried as a like and never reveals the other person's like
- swipes are written to SQLite
- reset clears swipes and matches
- `POST /api/swipe` validation (invalid direction, malformed id, missing profile, broken JSON)

## Project structure

```
src/
  app/
    api/
      feed/route.ts      GET /api/feed
      swipe/route.ts     POST /api/swipe
      matches/route.ts   GET /api/matches
      reset/route.ts     POST /api/reset (demo only)
    globals.css          design tokens + component styles
    layout.tsx           Bricolage Grotesque, metadata, viewport
    page.tsx             app entry
  components/
    app-shell.tsx        tab shell and state
    discover.tsx         deck state, keyboard, empty/error/reset
    swipe-card.tsx       drag physics, stamps, card stack
    match-modal.tsx      "It's a match!" screen
    matches.tsx          mutual matches list
    home.tsx             placeholder Home tab
    bottom-nav.tsx       tab bar with active pill
    top-bar.tsx / logo.tsx
  lib/
    db.ts                schema, seed, privacy-safe queries
    seed-data.ts         32 profiles (12 pre-liked)
    client.ts            typed fetch helpers
    types.ts             shared types
    db.test.ts           17 backend tests
public/profiles/         32 local placeholder portraits
```

## Notes and trade-offs

- **Single user, no auth**, as specified. The logged-in user is labelled “R” on the match screen; no user profile is stored.
- **Photos are local** in `public/profiles` so the demo works offline. They are placeholder portraits from Unsplash.
- **SQLite is local-first.** It is perfect for this assignment. On a serverless host with an ephemeral filesystem the database would reset or fail to write; the `db.ts` module is isolated so it could be swapped for Postgres/Turso.
- **`POST /api/reset` is for demos only.** It deletes swipes, and therefore matches, so the deck can be shown again.
- **Home is deliberately empty** (with a short explanation and a link to Discover) rather than a second feature, per the brief.
