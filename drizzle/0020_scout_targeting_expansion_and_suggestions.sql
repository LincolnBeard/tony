ALTER TABLE `scout_configs` ADD COLUMN `eras` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `scout_configs` ADD COLUMN `card_types` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `scout_configs` ADD COLUMN `graders` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `scout_configs` ADD COLUMN `grade_band` text DEFAULT 'any' NOT NULL;
--> statement-breakpoint
ALTER TABLE `scout_configs` ADD COLUMN `floor_usd` real;
--> statement-breakpoint
ALTER TABLE `scout_configs` ADD COLUMN `pop_ceiling` integer;
--> statement-breakpoint
ALTER TABLE `scout_configs` ADD COLUMN `momentum_only` integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
ALTER TABLE `scout_configs` ADD COLUMN `forecast_upside_only` integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
ALTER TABLE `scout_configs` ADD COLUMN `liquid_min_sales` integer;
--> statement-breakpoint
ALTER TABLE `scout_configs` ADD COLUMN `deal_shapes` text DEFAULT '' NOT NULL;
--> statement-breakpoint
CREATE TABLE `scout_dismissed_suggestions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`signature` text NOT NULL,
	`dismissed_at` text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `scout_dismissed_suggestions_signature_unique` ON `scout_dismissed_suggestions` (`signature`);
