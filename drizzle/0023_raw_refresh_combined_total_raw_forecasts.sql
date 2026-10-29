ALTER TABLE `portfolio_snapshots` ADD COLUMN `graded_usd` real;
--> statement-breakpoint
ALTER TABLE `portfolio_snapshots` ADD COLUMN `raw_est_usd` real;
--> statement-breakpoint
ALTER TABLE `portfolio_snapshots` ADD COLUMN `combined_usd` real;
--> statement-breakpoint
CREATE TABLE `raw_price_points` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `raw_card_id` integer NOT NULL,
  `price_usd` real NOT NULL,
  `source` text NOT NULL DEFAULT '',
  `recorded_on` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `raw_price_points_card_idx` ON `raw_price_points` (`raw_card_id`);
--> statement-breakpoint
CREATE TABLE `raw_sales_evidence` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `raw_card_id` integer NOT NULL,
  `sale_date` text NOT NULL,
  `price` real NOT NULL,
  `source` text NOT NULL,
  `description` text NOT NULL DEFAULT '',
  `verified` integer NOT NULL DEFAULT 1
);
--> statement-breakpoint
CREATE INDEX `raw_sales_evidence_card_idx` ON `raw_sales_evidence` (`raw_card_id`);
--> statement-breakpoint
CREATE TABLE `raw_forecasts` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `raw_card_id` integer NOT NULL,
  `issued_at` text NOT NULL,
  `horizon_days` integer NOT NULL,
  `range_low` real NOT NULL,
  `range_high` real NOT NULL,
  `midpoint` real NOT NULL,
  `confidence` text NOT NULL,
  `basis_n` integer NOT NULL DEFAULT 0,
  `basis_last_sale` text NOT NULL DEFAULT '',
  `liquidity` text NOT NULL DEFAULT 'thin',
  `regime` text NOT NULL DEFAULT 'normal',
  `model_version` text NOT NULL DEFAULT 'fc-v1-raw',
  `origin` text NOT NULL DEFAULT 'live',
  `status` text NOT NULL DEFAULT 'open',
  `realized_value` real,
  `in_range` integer,
  `graded_at` text
);
--> statement-breakpoint
CREATE INDEX `raw_forecasts_card_idx` ON `raw_forecasts` (`raw_card_id`);
--> statement-breakpoint
CREATE INDEX `raw_forecasts_origin_status_idx` ON `raw_forecasts` (`origin`, `status`);
