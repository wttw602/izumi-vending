ALTER TABLE `machine_products` ADD `temperature` text;--> statement-breakpoint
ALTER TABLE `machines` ADD `code` text;--> statement-breakpoint
ALTER TABLE `machines` ADD `accepts_cash` integer DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `machines` ADD `cashless` text;--> statement-breakpoint
ALTER TABLE `products` ADD `container` text;--> statement-breakpoint
ALTER TABLE `products` ADD `size_ml` integer;