# The Graded Vault — Pokémon Card Portfolio Dashboard

A private trading-desk dashboard for a graded Pokémon card collection:
portfolio valuation from verified sold comps, per-card detail pages with
sales evidence and Hold / Sell / Trim calls, a scout team that sweeps
marketplaces for under-market listings, a findings ledger with strict
liveness rules, a market terminal that prices every listing against its
card's market value, slab lineage tracking, and a pixel-art town the
scouts wander.

This repository is the **public demo export** of a private, single-owner
app. It ships with **demo/sample data only** (see below). The live
version's collection data is private and is not included anywhere in
this repo — there is no database file, and the seed data in code is the
invented demo set described below.

## Demo data

On a fresh boot the app seeds itself with a small, clearly fake sample
collection (`server/src/actions.ts`, the `SEED` constant, headed
"DEMO SAMPLE DATA"):

- 12 well-known cards (Base Set Charizard, Neo Genesis Lugia, Moonbreon,
  151 Charizard ex, …) with invented cert numbers (`DEMO-1001`, …) and
  plausible sample prices — portfolio total $20,300.
- A few labeled sample sales records, one labeled unverified sale, one
  demo sold card and one demo traded card (trade history view).
- Four portfolio snapshots (Sep–Oct 2026) so the growth chart renders.
- A small demo watchlist (mid-era / vintage theses, silver-border World
  Championship targets), demo price-source registry, demo scout
  statuses, and sample pop records.

The demo's "today" is fixed at October 15, 2026 (`server/src/demoClock.ts`),
where the sample data ends, so nothing in it goes stale. The town clock and
its seasons still follow the visitor's real time.

No real collection, cert numbers, prices, or trade history from the
private deployment are included.

## Run it standalone

Requirements: [Bun](https://bun.sh) 1.3+.

```sh
bun install   # installs deps; the Muse space SDK is vendored at vendor/space-sdk.tgz
bun run start # builds the client if needed, migrates + seeds a local DB, serves everything
```

Then open **http://localhost:4173**.

What `bun run start` does (`server/standalone.ts`):

- Creates a local SQLite database (default `data/graded-vault.db`,
  override with `DATABASE_PATH`; see `.env.example`) and applies the
  drizzle migrations (from the embedded copy of `drizzle/*.sql` — see
  Deploying → Vercel for why). Delete the file to reset to the
  pristine demo seed. Set `DATABASE_URL` + `DATABASE_AUTH_TOKEN`
  instead to point this same server at a remote libsql (Turso)
  database.
- Serves the React client from `client/dist/` (built on demand by
  `client/build-standalone.mjs`, a direct Bun.build of the client with
  the canonical production configuration — the SDK's own client
  builder only runs inside the Muse runtime, by design, so this
  export builds the same bundle without it).
- Proxies `/card-art/<set>/<number>.png` to the Pokémon TCG image CDN,
  the same path `vercel.json` rewrites, so card art loads locally.
- Answers the client's action calls at `POST /actions` with the real
  action layer (`server/src/actions.ts`), request/response validated
  against the actions' own zod schemas.

Other scripts:

```sh
bun run dev                  # rebuild client + serve with --watch on the server
bun run build:client:standalone  # client bundle only
bun run build:server         # bundle the action layer (not needed by start)
bun run typecheck            # passes (client + server)
```

No client code changes were needed for standalone mode: the client
already speaks same-origin `POST ./actions` with a `{action, args}`
body and a `{data}` response, which is exactly what the standalone
server implements. The one substitution is server-side: where the
Muse runtime injects its hosted `ctx` (database, agents, search,
inference), `server/standalone.ts` injects a local shim — a real
database, and honest stubs for the rest (below).

## Demo mode — what's live, what's stubbed

The standalone build runs in a clearly-labeled **demo mode**. The
database and every local interaction are real; only the services that
exist solely inside the Muse runtime are stubbed, and each stub is
designed to fail *honestly* rather than fake a result:

**Live (real, against the local DB):**

- Portfolio reads (`getPortfolio`) — totals, cards, sales evidence,
  watchlist, snapshots/growth chart, ledger, terminal, lineage.
- All local writes: Pass on deals/listings, Closed / Ended
  (owner-terminal), card value edits, watchlist updates, exit drafts,
  lineage watches/events — persisted in the local SQLite file (on the
  hosted demo, in the visitor's own browser; see Deploying → Vercel).
- The demo seed itself (applied idempotently by the actions on first
  read, the `ensure*` functions in `server/src/actions.ts`).

**Stubbed (demo mode):**

- **Live price research** (`ctx.agent.spawnTask`) — the daily-refresh
  research agent doesn't exist outside Muse. `refreshPrices` still
  runs its local bookkeeping (snapshot, logs) and reports, in its own
  summary, that the research dispatch failed because demo mode is on —
  prices are *not* silently treated as refreshed.
- **Scout web hunts** (`ctx.tool.web_search` + extraction) — web
  search returns zero results and AI extraction is off, so
  `scoutSweep` runs its pipeline and logs that the hunt could not
  complete in demo mode instead of inventing listings. Liveness
  cross-checks likewise come back inconclusive, never fabricated.
- **Slab photo OCR** (`ctx.inference`) — Show Mode's photo read
  reports the photo "couldn't be read"; its QR-decode and manual cert
  lookup paths still work against local data.
- **Scheduled jobs** — the managed crons in `space.json` (daily
  refresh, 2-hourly sweep) belong to the Muse runtime. Standalone,
  refresh/sweep only happen when triggered from the UI.
- **Cross-client invalidation** (`ctx.invalidateQueries`) — a no-op;
  the page refetches after its own actions as usual.

## Deploying

### A persistent-process host (VPS, Fly.io, Render, a container)

The standalone server is a single long-lived Bun process with a local
SQLite file: `bun install && bun run start`, with `PORT` set by the
host. Done — nothing else in this section applies.

### Vercel (free Hobby tier)

Vercel runs short-lived functions with **no persistent process and no
durable local disk**, so the file-backed database can't live there.
This repo is wired for the serverless shape instead:

- **Client** → static files. Vercel runs
  `bun ./client/build-standalone.mjs` (see `vercel.json`) and serves
  `client/dist/`.
- **`POST /actions`** → the Vercel Function in `api/actions.ts`
  (a rewrite in `vercel.json` maps `/actions` → `/api/actions`;
  SPA deep links fall back to `index.html`).
- **Data** → nothing to set up. The demo is public and has no accounts,
  so each request runs on its own in-memory copy of the demo seed
  (`server/src/sandbox.ts`, Node's built-in SQLite). A visitor's changes
  are kept in their own browser (`client/src/demoLog.ts`) and replayed on
  each request, so nobody sees anyone else's edits. The **Demo** chip
  resets them. To use one shared database instead, set `DEMO_SANDBOX=0`,
  `DATABASE_URL` and `DATABASE_AUTH_TOKEN` (any libsql/Turso database;
  tables and seed are created on first load). Visitors then share edits.
- **Runtime** → Vercel's standard **Node.js runtime**. (An earlier
  version pinned Vercel's Bun public-beta runtime via `bunVersion`
  in `vercel.json` while the function file also declared
  `runtime: "nodejs"` — contradictory, and the combination returned
  Vercel's plain-text 500 on every `/actions` call: the function
  died before any handler code ran, with the cause in no readable
  log. `bunVersion` is removed; Bun remains the package manager and
  builds the client, which is build-time only.) Two structural
  choices keep the Node function alive and diagnosable:
  - A shared remote database, if used, is reached through the **web builds** of
    `@libsql/client` and `drizzle-orm` (`@libsql/client/web`,
    `drizzle-orm/libsql/web`) — pure JavaScript over HTTPS/WSS. The
    default Node builds eagerly import the native `libsql` addon at
    module load; a bundle that fails to place that addon kills the
    function at import time. Only the local file database (the
    standalone server) uses the Node builds.
  - `api/actions.ts` is a Web-standard `POST` method export with
    **no top-level imports**: the host graph loads through a dynamic
    import inside the handler, so any load/connect failure is
    reported to the caller as JSON
    `{ error: { name, message } }` (HTTP 500) instead of an opaque
    platform 500. If `/actions` ever 500s, the response body IS the
    diagnosis.

**Deploy:** in [Vercel](https://vercel.com), **Add New → Project**,
import this repository and deploy. `vercel.json` already holds the
build settings and no environment variables are needed. Live research,
scout hunts and slab OCR stay stubbed and labeled on Vercel too.

## Layout

- `client/` — React 19 + Recharts + Tailwind 4 single-page app
  (`client/src/App.tsx`), a permanent dark vaporwave theme (Night Vapor), WCAG 2.1 AA target. `client/build-standalone.mjs` builds
  it outside the Muse runtime; `client/build.mjs` is the runtime's
  own build shim.
- `server/` — Bun server actions + Drizzle schema, plus
  `server/standalone.ts`, the persistent-process demo host (static
  client + action endpoint). Everything a host needs beyond its own
  process model — database, schema, demo-mode `ctx` stubs, action
  dispatch — lives in `server/src/host.ts`, shared by both hosts.
- `api/` — the Vercel Function shell (`api/actions.ts`): a
  Web-standard `POST` handler over `server/src/host.ts`, loaded
  dynamically so failures self-report as JSON. See Deploying →
  Vercel.
- `scripts/` — `embed-migrations.mjs`, which regenerates
  `server/src/migrations-data.ts` from `drizzle/*.sql`
  (`bun run embed:migrations`).
- `drizzle/` — SQL migrations (schema only, no data).
- `vendor/` — the vendored `@hatch/space-sdk` tarball (referenced by
  `package.json` as a `file:` dependency so installs work anywhere).

## Notes

- `app.db` (the live database) is deliberately excluded and covered by
  `.gitignore`, along with `node_modules`, build output, and `.env`.
- Internal planning docs from the private build (`DATA-PLAN.md`,
  `AGENTS.md`) are not part of this export.
- Prices in the demo seed are illustrative. In the live app every price
  is labeled by source type — verified sold comp, active listing/ask,
  aggregator value, or seller-reported/unverified — and unverified or
  single-source prints never set official values.
