ALTER TABLE `gifts` ADD `status` text DEFAULT 'menunggu' NOT NULL;--> statement-breakpoint
ALTER TABLE `gifts` ADD `order_code` text;--> statement-breakpoint
ALTER TABLE `gifts` ADD `harga` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `gifts` ADD `percobaan` integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `gifts` ADD `bayar_url` text;--> statement-breakpoint
ALTER TABLE `gifts` ADD `bayar_sampai` integer;--> statement-breakpoint
ALTER TABLE `gifts` ADD `lunas_at` integer;--> statement-breakpoint
CREATE UNIQUE INDEX `gifts_order_idx` ON `gifts` (`order_code`);--> statement-breakpoint
-- Kado dari sebelum ada pembayaran tetap bisa dibuka.
UPDATE `gifts` SET `status` = 'lunas';
