CREATE TABLE `gifts` (
	`slug` text PRIMARY KEY NOT NULL,
	`gift_id` text NOT NULL,
	`untuk` text NOT NULL,
	`pesan` text NOT NULL,
	`dari` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
