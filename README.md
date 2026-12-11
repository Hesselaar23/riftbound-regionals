# Riftbound Regionals — deck & meta explorer

Browse Riftbound Regional tournament data: **enrolled players (rosters), legend/meta breakdowns,
and full decklists** — all from **official Riot Organized Play** pages.

There are two front-ends over the same data:

- **`web/`** — the primary app, built with **React + Vite + Tailwind + shadcn/ui**.
- **`index.html`** (+ `assets/`) — a zero-build, double-click static fallback (bundled data).

## View it

**shadcn/ui app (recommended):**

```bash
cd web
npm install        # first time only
npm run dev        # dev server with hot reload  → http://localhost:5173
# or:
npm run build && python3 -m http.server 8756 --directory dist   # production build
```

**Static fallback:** just open **`index.html`** in your browser (no server needed — data is
bundled into `assets/js/data.js`).

## What's in it

| Event | What's shown | Source |
|-------|--------------|--------|
| **North American Regional Championship** (Las Vegas, Dec 11–13 2026) | All **391 enrolled players** (searchable). Decklists are **hidden** by the organizer until Riot publishes a post-event breakdown. | Official event page |
| **Utrecht Regional Qualifier** | Legend meta (Day 1 vs Day 2) + **40 full decklists** (Top 8 + Best-of), winner: Squirtle / Azir. | Riot "Utrecht's Top Decks" |
| **Vancouver Regional Qualifier** | Legend meta + **42 full decklists**, winner: Alanzq / Diana. | Riot "Vancouver's Top Decks" |

Each decklist opens to show main deck, battlefields, rune pool and sideboard.

## Why these sources

Riftbound tournament data lives in two official places:

- **The event platform** (`playriftbound.com/events/...`) is server-rendered and exposes the
  **enrolled roster** directly. Decklists are governed by a per-event *deck visibility* setting
  that is **hidden for Regional Championships** (competitive integrity) — so only names are public
  until/after the event.
- **The "Top Decks" news articles** publish the **legend meta tables and full Top-8 + Best-of
  decklists** for completed RQs. These render client-side, so they were captured with a browser.

(Mobalytics has similar data but sits behind Cloudflare and isn't script-fetchable.)

## Refresh the data

- **Vegas roster** (live, scriptable):

  ```bash
  node scripts/refresh-vegas.mjs
  ```

  Re-fetches the official event page and rebuilds everything.

- **RQ decklists / meta**: these come from client-rendered articles, so they're captured with a
  browser rather than a cron job. The captured inputs live in `scripts/raw/*.result.txt`; to add
  another RQ, capture its "Top Decks" article the same way and extend `scripts/build-data.mjs`.

- **Rebuild from existing raw inputs:**

  ```bash
  node scripts/build-data.mjs
  ```

## Layout

```
web/                    # shadcn/ui + Vite + React app (primary UI)
  src/components/        # EventView, LegendMeta, DeckGrid, DeckDialog, Roster, TierBadge
  src/lib/events.ts      # loads src/data/*.json
  src/data/*.json        # per-event data (synced by build-data.mjs)
index.html              # static fallback shell
assets/js/app.js        # static fallback UI (vanilla JS)
assets/js/data.js       # bundled data for the fallback (generated)
data/*.json             # per-event data + index (generated)
scripts/build-data.mjs  # builds data/*.json, data.js AND web/src/data/*.json from scripts/raw/
scripts/refresh-vegas.mjs
scripts/raw/            # captured official-source inputs
```

`node scripts/build-data.mjs` (or `refresh-vegas.mjs`) regenerates data for **both** front-ends.

Fan-made; not affiliated with or endorsed by Riot Games.

## Deployment

Live at **https://riftbound.hesselaar.dev** — a Cloudflare Worker (`riftbound-regionals`)
serving the static assets in `web/dist` (see `wrangler.jsonc`), with the custom domain
provisioned by the `routes` entry. Deployed by direct upload with Wrangler, not CI.

**To update the live site** (e.g. after refreshing data):

```bash
cd web && npm run build          # rebuild web/dist
cd .. && npx wrangler deploy     # upload to Cloudflare (needs `wrangler login` once)
git add -A && git commit -m "data: refresh" && git push   # keep the repo in sync
```

Linked from the hesselaar.dev portfolio.
