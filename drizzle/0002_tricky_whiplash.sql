CREATE TABLE `beverage_catalog` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`source` text NOT NULL,
	`source_id` text NOT NULL,
	`name` text NOT NULL,
	`brand` text,
	`maker` text,
	`category` text,
	`container` text,
	`size_ml` integer,
	`image_url` text,
	`jan` text,
	`raw` text,
	`fetched_at` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `beverage_catalog_source_source_id_unique` ON `beverage_catalog` (`source`,`source_id`);