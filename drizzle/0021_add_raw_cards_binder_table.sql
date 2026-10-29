CREATE TABLE `raw_cards` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`printing` text DEFAULT '' NOT NULL,
	`language` text DEFAULT 'EN' NOT NULL,
	`rarity` text DEFAULT '' NOT NULL,
	`binder` integer DEFAULT 1 NOT NULL,
	`section` text DEFAULT '' NOT NULL,
	`quantity` integer DEFAULT 1 NOT NULL,
	`est_value_usd` real DEFAULT 0 NOT NULL,
	`source` text DEFAULT '' NOT NULL,
	`value_note` text DEFAULT '' NOT NULL,
	`variant_flag` integer DEFAULT 0 NOT NULL,
	`status` text DEFAULT 'in_binder' NOT NULL,
	`valued_as_of` text DEFAULT '2026-10-15' NOT NULL,
	`graduated_cert` text,
	`sort_order` integer DEFAULT 0 NOT NULL
);
