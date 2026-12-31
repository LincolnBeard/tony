import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { demoNow } from "./demoClock.js";

export const cards = sqliteTable("cards", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  year: integer("year").notNull(),
  setName: text("set_name").notNull(),
  number: text("number").notNull(),
  grader: text("grader").notNull(),
  grade: text("grade").notNull(),
  cert: text("cert").notNull().unique(),
  vaultUsd: real("vault_usd"),
  checkedUsd: real("checked_usd"),
  /* Cost basis (Remedies pass 1, Oct 13, 2026 — audit remedy P0-3):
     what the owner actually paid, entered per card. NULL on every
     card until he records one — the vault CSV cost column was blank,
     so NOTHING is seeded and no allocation is ever invented. Drives
     the per-card unrealized P&L and the portfolio cost summary. */
  costBasisUsd: real("cost_basis_usd"),
  costNote: text("cost_note"),
  costDate: text("cost_date"),
  /* Card art (Glass Vault phase 1, Oct 13, 2026): the REAL card image
     for this exact printing, resolved per cert (see CARD_ART in
     actions.ts). NULL for the 7 Japanese prints with no verified image
     — actual card art or nothing, never a substitute printing and
     never generated art. */
  imageUrl: text("image_url"),
  advisorCall: text("advisor_call").notNull().default("HOLD"),
  advisorReason: text("advisor_reason").notNull().default(""),
  notes: text("notes").notNull().default(""),
  status: text("status").notNull().default("active"),
  soldPrice: real("sold_price"),
  soldDate: text("sold_date"),
  lastChecked: text("last_checked"),
  popInfo: text("pop_info"),
  era: text("era").notNull().default("Vintage"),
});

export const salesEvidence = sqliteTable("sales_evidence", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  cardCert: text("card_cert").notNull(),
  saleDate: text("sale_date").notNull(),
  price: real("price").notNull(),
  source: text("source").notNull(),
  description: text("description").notNull(),
  // 1 = verified / sourced comp. 0 = UNVERIFIED seller-reported signal —
  // never used in headline values, verified averages, or chart series.
  verified: integer("verified").notNull().default(1),
});

export const watchlist = sqliteTable("watchlist", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  kind: text("kind").notNull().default("watch"),
  priceContext: text("price_context").notNull().default(""),
  thesis: text("thesis").notNull().default(""),
  actionRule: text("action_rule").notNull().default(""),
  lastChecked: text("last_checked"),
  status: text("status").notNull().default("Watching"),
  sortOrder: integer("sort_order").notNull().default(0),
  scoutId: text("scout_id"),
  /* Owner management (Oct 14, 2026 — spec Q/R): structured fields for
     owner-added/edited items. Legacy seeded rows leave these blank —
     their facts live in name/priceContext as before. */
  setName: text("set_name").notNull().default(""),
  cardNumber: text("card_number").notNull().default(""),
  intent: text("intent").notNull().default(""),
  gradeLabel: text("grade_label").notNull().default(""),
  maxBuyUsd: real("max_buy_usd"),
});

/* Scout configuration (Oct 14, 2026 — spec R.3): owner-saved setup for
   the five existing scouts. No row = defaults (active, all groups, no
   ceiling, default marketplaces) so nothing changes until the owner
   changes it. focusGroups is a comma-joined list of target-group keys
   (see targetGroupFor); empty = all groups. */
export const scoutConfigs = sqliteTable("scout_configs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  scoutId: text("scout_id").notNull().unique(),
  isActive: integer("is_active").notNull().default(1),
  focusGroups: text("focus_groups").notNull().default(""),
  ceilingUsd: real("ceiling_usd"),
  tier1DiscountPct: real("tier1_discount_pct"),
  marketplaces: text("marketplaces").notNull().default(""),
  /* Targeting expansion (Oct 15, 2026): grouped dimensions beyond the
     theme focus list. Comma-joined key lists; empty = unrestricted
     (same convention as focusGroups). gradeBand is single-select.
     floorUsd joins ceilingUsd as the price band. Signal toggles:
     momentumOnly / forecastUpsideOnly (0/1), popCeiling (max pop),
     liquidMinSales (min verified sales / 30d), dealShapes
     (comma-joined: auction,bin,best_offer). Defaults reproduce the
     pre-expansion behavior exactly. */
  eras: text("eras").notNull().default(""),
  cardTypes: text("card_types").notNull().default(""),
  graders: text("graders").notNull().default(""),
  gradeBand: text("grade_band").notNull().default("any"),
  floorUsd: real("floor_usd"),
  popCeiling: integer("pop_ceiling"),
  momentumOnly: integer("momentum_only").notNull().default(0),
  forecastUpsideOnly: integer("forecast_upside_only").notNull().default(0),
  liquidMinSales: integer("liquid_min_sales"),
  dealShapes: text("deal_shapes").notNull().default(""),
});

/* Dismissed hunt suggestions (Oct 15, 2026): the owner's standing
   PASS rule applied to Suggested hunts — a dismissed signature is
   never re-suggested in that form again. A materially changed basis
   (new window / new numbers) derives a NEW signature and may return,
   visibly dated. Suggestions themselves are computed on read from
   the verified tape; only dismissals persist. */
export const scoutDismissedSuggestions = sqliteTable("scout_dismissed_suggestions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  signature: text("signature").notNull().unique(),
  dismissedAt: text("dismissed_at").notNull().default(""),
});

/* Dated reference-price points per watchlist item (Oct 14, 2026): the
   Oct 8, 2026 seed figure plus one point per re-check that produced a
   defensible single figure. The Growth heatmap colours watchlist tiles
   from the change between the first and latest points. */
export const watchPricePoints = sqliteTable("watch_price_points", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  watchId: integer("watch_id").notNull(),
  priceUsd: real("price_usd").notNull(),
  sourceType: text("source_type").notNull().default(""),
  recordedOn: text("recorded_on").notNull(),
});

export const portfolioSnapshots = sqliteTable("portfolio_snapshots", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  snapshotDate: text("snapshot_date").notNull(),
  totalUsd: real("total_usd").notNull(),
  pricedCount: integer("priced_count").notNull().default(0),
  note: text("note").notNull().default(""),
  /* Combined-total components (Oct 20, 2026 — owner direction: raw
     joins the graded side in the TOTAL COLLECTION VALUE). totalUsd
     stays the GRADED official, exactly as always. gradedUsd mirrors
     it, rawEstUsd is the live raw estimated total (est. raw NM), and
     combinedUsd = graded + raw. NULL on every row before Oct 20,
     2026 — the combined line starts today and is NEVER backfilled. */
  gradedUsd: real("graded_usd"),
  rawEstUsd: real("raw_est_usd"),
  combinedUsd: real("combined_usd"),
});

export const scoutStatus = sqliteTable("scout_status", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  scoutId: text("scout_id").notNull().unique(),
  name: text("name").notNull(),
  pokemon: text("pokemon").notNull(),
  emoji: text("emoji").notNull(),
  territory: text("territory").notNull(),
  statusLine: text("status_line").notNull().default(""),
  lastChecked: text("last_checked"),
  findsCount: integer("finds_count").notNull().default(0),
  lastSweepAt: text("last_sweep_at"),
  lastSweepCandidates: integer("last_sweep_candidates").notNull().default(0),
  lastSweepFinds: integer("last_sweep_finds").notNull().default(0),
});

export const scoutSweeps = sqliteTable("scout_sweeps", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  scoutId: text("scout_id").notNull(),
  sweptAt: text("swept_at").notNull(),
  sourcesChecked: text("sources_checked").notNull().default(""),
  candidatesSeen: integer("candidates_seen").notNull().default(0),
  findsCount: integer("finds_count").notNull().default(0),
  tier1Count: integer("tier1_count").notNull().default(0),
  tier2Count: integer("tier2_count").notNull().default(0),
  note: text("note").notNull().default(""),
});

export const marketListings = sqliteTable("market_listings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  subjectKey: text("subject_key").notNull(),
  subjectName: text("subject_name").notNull(),
  gradeLabel: text("grade_label").notNull().default(""),
  askingUsd: real("asking_usd").notNull(),
  marketUsd: real("market_usd"),
  marketplace: text("marketplace").notNull().default(""),
  seller: text("seller"),
  shipsFrom: text("ships_from"),
  listingUrl: text("listing_url"),
  foundAt: text("found_at").notNull().default(""),
  lastSweptAt: text("last_swept_at"),
  scoutId: text("scout_id").notNull().default(""),
  passed: integer("passed").notNull().default(0),
  status: text("status").notNull().default("live"),
  prevAskingUsd: real("prev_asking_usd"),
  firstFoundAt: text("first_found_at"),
  // Liveness verification (never post an ended listing): the last time
  // this listing's page was checked and confirmed live/for sale. Ended
  // listings carry status='gone' plus ended_at / ended_reason and are
  // never returned as live listings.
  lastVerifiedLiveAt: text("last_verified_live_at"),
  endedAt: text("ended_at"),
  endedReason: text("ended_reason"),
  // Tightened liveness (Oct 9, 2026): consecutive INCONCLUSIVE checks
  // (bot-blocked / unreachable). 3+ in a row demotes the row to 'stale'
  // (out of every live surface); 72h with no positive proof retires it
  // to 'gone'. last_check_at = most recent check of any verdict.
  // ends_at = known auction/listing end (ISO) — a past end time is
  // positive evidence and expires the row without needing a page fetch.
  verifyMissStreak: integer("verify_miss_streak").notNull().default(0),
  lastCheckAt: text("last_check_at"),
  endsAt: text("ends_at"),
});

export const dealFeed = sqliteTable("deal_feed", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  cardName: text("card_name").notNull(),
  gradeLabel: text("grade_label").notNull().default(""),
  askingUsd: real("asking_usd").notNull(),
  marketUsd: real("market_usd"),
  discountPct: real("discount_pct"),
  marketplace: text("marketplace").notNull().default(""),
  seller: text("seller"),
  listingUrl: text("listing_url"),
  foundAt: text("found_at").notNull().default(""),
  scoutId: text("scout_id").notNull().default(""),
  checkedDate: text("checked_date"),
  note: text("note").notNull().default(""),
  isExample: integer("is_example").notNull().default(0),
  // 1 = the owner passed on this suggested find — persisted hidden, rendered
  // nowhere, and never resurrected as an active suggestion on refresh.
  passed: integer("passed").notNull().default(0),
  // 1 = Tier 1 pinned deal (>=15% under verified comp, linked).
  // 2 = Tier 2 close / worth a look (8–15% under comp, or under a watchlist
  // max-buy, linked). 0 = sighting (no reachable link).
  tier: integer("tier").notNull().default(1),
  // Findings Ledger lifecycle: new | live | price_dropped | gone | bought | sighting
  status: text("status").notNull().default("new"),
  firstFoundAt: text("first_found_at"),
  lastSeenAt: text("last_seen_at"),
  prevAskingUsd: real("prev_asking_usd"),
  subjectKey: text("subject_key"),
  targetGroup: text("target_group").notNull().default(""),
  // Liveness verification (never post an ended listing): last time the
  // listing page was confirmed live/for sale; when it ends, status flips
  // to 'gone' with ended_at / ended_reason and it leaves every live
  // surface (pinned feed, Close tier, ledger-live, Market Terminal).
  lastVerifiedLiveAt: text("last_verified_live_at"),
  endedAt: text("ended_at"),
  endedReason: text("ended_reason"),
  // Same tightened-liveness bookkeeping as market_listings (see there).
  verifyMissStreak: integer("verify_miss_streak").notNull().default(0),
  lastCheckAt: text("last_check_at"),
  endsAt: text("ends_at"),
});

export const priceSources = sqliteTable("price_sources", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  sourceType: text("source_type").notNull().default(""),
  coverage: text("coverage").notNull().default(""),
  caveat: text("caveat").notNull().default(""),
  trustLevel: text("trust_level").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const dealAlerts = sqliteTable("deal_alerts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  alertType: text("alert_type").notNull().default("tier1_find"),
  cardName: text("card_name").notNull(),
  price: real("price"),
  discountPct: real("discount_pct"),
  listingUrl: text("listing_url"),
  payload: text("payload").notNull().default(""),
  status: text("status").notNull().default("pending_delivery"),
  createdAt: text("created_at").notNull().default(""),
});

export const popHistory = sqliteTable("pop_history", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  cert: text("cert").notNull(),
  cardName: text("card_name").notNull().default(""),
  popTotal: integer("pop_total").notNull(),
  popGrade: integer("pop_grade"),
  recordedAt: text("recorded_at").notNull().default("2026-10-08"),
});

export const paperPositions = sqliteTable("paper_positions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  scoutId: text("scout_id").notNull(),
  dealId: integer("deal_id"),
  cardName: text("card_name").notNull(),
  entryUsd: real("entry_usd").notNull(),
  marketUsd: real("market_usd"),
  sizeFactor: real("size_factor").notNull().default(1),
  status: text("status").notNull().default("open"),
  createdAt: text("created_at").notNull().default(""),
});

export const exitDrafts = sqliteTable("exit_drafts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  cert: text("cert").notNull(),
  cardName: text("card_name").notNull().default(""),
  title: text("title").notNull().default(""),
  description: text("description").notNull().default(""),
  suggestedPrice: real("suggested_price"),
  priceSource: text("price_source").notNull().default(""),
  status: text("status").notNull().default("draft"),
  salePrice: real("sale_price"),
  feeEstimate: real("fee_estimate"),
  netUsd: real("net_usd"),
  soldDate: text("sold_date"),
  createdAt: text("created_at").notNull().default(""),
});

export const lineageWatch = sqliteTable("lineage_watch", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  cert: text("cert").notNull().unique(),
  label: text("label").notNull().default(""),
  relation: text("relation").notNull().default("watched"),
  note: text("note").notNull().default(""),
  createdAt: text("created_at").notNull().default(""),
});

export const lineageEvents = sqliteTable("lineage_events", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  cert: text("cert").notNull(),
  eventDate: text("event_date").notNull().default(""),
  eventType: text("event_type").notNull().default("appearance"),
  venue: text("venue").notNull().default(""),
  price: real("price"),
  sourceLabel: text("source_label").notNull().default(""),
  linkUrl: text("link_url"),
  verified: integer("verified").notNull().default(1),
  note: text("note").notNull().default(""),
});

/* Investment Committee records: one persisted verdict per qualifying
   find (Tier 1, or ask >= $150). Generated once from the data on file
   (bull = finding scout's comp case, bear = Team Rocket's red-team
   points, liquidity = Snorlax's volume ruling) and never regenerated,
   so verdicts can be graded against outcomes later. */
export const committeeRecords = sqliteTable("committee_records", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  dealId: integer("deal_id").notNull().unique(),
  cardName: text("card_name").notNull().default(""),
  score: integer("score").notNull().default(0),
  verdict: text("verdict").notNull().default(""),
  bull: text("bull").notNull().default(""),
  bear: text("bear").notNull().default(""),
  liquidity: text("liquidity").notNull().default(""),
  rationale: text("rationale").notNull().default(""),
  createdAt: text("created_at").notNull().default(""),
});

/* Forecast Engine v1 (fc-v1): per-card value RANGES at 30/90/180 days,
   computed ONLY from verified sold comps (see isForecastComp in
   actions.ts — the verified flag plus the price_sources registry's
   source-type rules). Every issued forecast is logged at issuance and
   graded at its horizon; origin keeps live and backtest records apart
   forever — the track record is always reported separately, never
   blended. regime is 'pump_suspended' only on rows that record a
   suspension decision context; suspended cards get NO forecast rows —
   their state is derived at read time from pumpFor(). */
export const cardForecasts = sqliteTable("card_forecasts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  cert: text("cert").notNull(),
  issuedAt: text("issued_at").notNull(),
  horizonDays: integer("horizon_days").notNull(),
  rangeLow: real("range_low").notNull(),
  rangeHigh: real("range_high").notNull(),
  midpoint: real("midpoint").notNull(),
  confidence: text("confidence", { enum: ["A", "B", "C"] }).notNull(),
  basisN: integer("basis_n").notNull().default(0),
  basisLastSale: text("basis_last_sale").notNull().default(""),
  liquidity: text("liquidity", { enum: ["deep", "moderate", "thin"] }).notNull().default("thin"),
  regime: text("regime", { enum: ["normal", "pump_suspended"] }).notNull().default("normal"),
  modelVersion: text("model_version").notNull().default("fc-v1"),
  origin: text("origin", { enum: ["live", "backtest"] }).notNull().default("live"),
  /* status: "superseded" (Remedies pass 1, Oct 13, 2026) marks a
     forecast retired because its evidence basis was corrected — it is
     excluded from every track-record statistic (neither hit nor
     miss) and never blocks re-issuance. The SQL column carries no
     CHECK constraint (see migration 0015), so this TS enum is the
     only change the new value needs. */
  status: text("status", { enum: ["open", "graded", "superseded"] }).notNull().default("open"),
  realizedValue: real("realized_value"),
  inRange: integer("in_range"),
  gradedAt: text("graded_at"),
});

/* Raw / ungraded binder cards (Oct 15, 2026): the owner's two physical
   binders, seeded from his valuation CSVs. These are ESTIMATED raw NM
   values (valued 2026-10-15) — a different evidence class from the
   graded book's verified comps, so they live in their own table and
   NEVER enter the GRADED official, graded forecasts, or graded P&L.
   OWNER DIRECTION (Oct 20, 2026) supersedes the Oct 15 separation for
   totals/forecasts: raw joins ALONGSIDE graded in a clearly-composed
   TOTAL COLLECTION VALUE (graded official + raw est., both labeled),
   raw values are re-priced by the daily refresh (raw_price_points
   accrues the history), and raw cards carry their OWN forecasts on a
   raw basis only (raw_forecasts, from raw_sales_evidence + raw price
   history — never graded comps). Lifecycle: in_binder →
   sent_to_grading (still counted, badged "At grading") → graduated
   (a graded cards row is created; this row leaves raw totals) or
   sold / traded (leaves totals, kept on record). */
export const rawCards = sqliteTable("raw_cards", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  printing: text("printing").notNull().default(""),
  language: text("language").notNull().default("EN"),
  rarity: text("rarity").notNull().default(""),
  binder: integer("binder").notNull().default(1),
  section: text("section").notNull().default(""),
  quantity: integer("quantity").notNull().default(1),
  estValueUsd: real("est_value_usd").notNull().default(0),
  source: text("source").notNull().default(""),
  valueNote: text("value_note").notNull().default(""),
  variantFlag: integer("variant_flag").notNull().default(0),
  status: text("status", { enum: ["in_binder", "sent_to_grading", "graduated", "sold", "traded"] }).notNull().default("in_binder"),
  valuedAsOf: text("valued_as_of").notNull().default("2026-10-15"),
  graduatedCert: text("graduated_cert"),
  /* Actual card art for this exact printing (Oct 15, 2026 coverage
     pass — see RAW_ART in rawArt.ts for the confidence gate). NULL
     for rows no source could match confidently: the actual-art rule
     is absolute, never a substitute printing. */
  imageUrl: text("image_url"),
  sortOrder: integer("sort_order").notNull().default(0),
});

/* Dated raw price-history points (Oct 20, 2026): one point per raw
   row per revaluation — the Oct 15, 2026 valuation baseline plus one
   point each time the refresh re-prices the row. RAW SOURCE POLICY
   (Oct 21, 2026 — owner law): re-pricing points come from
   PriceCharting / TCGplayer ONLY — the PriceCharting ungraded price
   for the exact printing (source "PriceCharting raw"), or the
   TCGplayer Near Mint market price when PriceCharting lacks the
   exact printing (source "TCGplayer market"). No eBay sold, no
   graded prices, no asks. priceUsd is PER COPY. This history is one
   of the raw-basis inputs to the raw forecast engine; it never
   feeds a graded figure. */
export const rawPricePoints = sqliteTable("raw_price_points", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  rawCardId: integer("raw_card_id").notNull(),
  priceUsd: real("price_usd").notNull(),
  source: text("source").notNull().default(""),
  recordedOn: text("recorded_on").notNull(),
});

/* Raw sold-comp evidence (Oct 20, 2026): completed RAW (ungraded)
   sales of the exact raw printing, filed by the refresh research via
   saveRawFindings. This is the raw forecast engine's comp set —
   deliberately a SEPARATE table from sales_evidence so a graded sale
   can never enter a raw forecast and a raw sale can never enter a
   graded one. verified follows the same convention as
   sales_evidence: 1 = sourced raw sold comp, 0 = context only. */
export const rawSalesEvidence = sqliteTable("raw_sales_evidence", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  rawCardId: integer("raw_card_id").notNull(),
  saleDate: text("sale_date").notNull(),
  price: real("price").notNull(),
  source: text("source").notNull(),
  description: text("description").notNull().default(""),
  verified: integer("verified").notNull().default(1),
});

/* Raw forecasts (Oct 20, 2026): the forecast engine's discipline on a
   RAW basis only — 30/90/180-day ranges + confidence computed by the
   same fcCompute math from raw sold comps (raw_sales_evidence) and
   the raw price history (raw_price_points), NEVER from graded sales
   or graded comps of the same card. Stored separately from
   card_forecasts, labeled "raw basis" wherever shown, graded at
   horizon against the row's then-current raw estimate the same way
   graded forecasts grade against the graded official. */
export const rawForecasts = sqliteTable("raw_forecasts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  rawCardId: integer("raw_card_id").notNull(),
  issuedAt: text("issued_at").notNull(),
  horizonDays: integer("horizon_days").notNull(),
  rangeLow: real("range_low").notNull(),
  rangeHigh: real("range_high").notNull(),
  midpoint: real("midpoint").notNull(),
  confidence: text("confidence", { enum: ["A", "B", "C"] }).notNull(),
  basisN: integer("basis_n").notNull().default(0),
  basisLastSale: text("basis_last_sale").notNull().default(""),
  liquidity: text("liquidity", { enum: ["deep", "moderate", "thin"] }).notNull().default("thin"),
  regime: text("regime", { enum: ["normal", "pump_suspended"] }).notNull().default("normal"),
  modelVersion: text("model_version").notNull().default("fc-v1-raw"),
  origin: text("origin", { enum: ["live", "backtest"] }).notNull().default("live"),
  status: text("status", { enum: ["open", "graded", "superseded"] }).notNull().default("open"),
  realizedValue: real("realized_value"),
  inRange: integer("in_range"),
  gradedAt: text("graded_at"),
});

export const refreshLogs = sqliteTable("refresh_logs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  ranAt: integer("ran_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => demoNow()),
  summary: text("summary").notNull(),
  cardsChecked: integer("cards_checked").notNull().default(0),
});
