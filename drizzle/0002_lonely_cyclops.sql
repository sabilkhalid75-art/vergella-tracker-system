CREATE TABLE `azienda_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nomeAzienda` varchar(255) NOT NULL DEFAULT 'TECALCO',
	`colore` varchar(50) NOT NULL DEFAULT '#0a7ea4',
	`logo` text,
	`descrizione` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `azienda_settings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','creator','operatore') NOT NULL DEFAULT 'user';