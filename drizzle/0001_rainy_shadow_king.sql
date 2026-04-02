CREATE TABLE `ordini` (
	`id` int AUTO_INCREMENT NOT NULL,
	`tipoVergella` enum('1370','610') NOT NULL,
	`quantitaOrdinata` varchar(50) NOT NULL,
	`dataOrdine` timestamp NOT NULL DEFAULT (now()),
	`dataPrevistArrivo` timestamp,
	`dataArrivoEffettiva` timestamp,
	`fornitore` varchar(255),
	`stato` enum('in_attesa','arrivato','ricevuto') NOT NULL DEFAULT 'in_attesa',
	`createdById` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ordini_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `prelievi` (
	`id` int AUTO_INCREMENT NOT NULL,
	`vergellaId` int NOT NULL,
	`operatoreId` int NOT NULL,
	`dataPrelievo` timestamp NOT NULL,
	`quantitaPrelevata` varchar(50) NOT NULL,
	`note` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `prelievi_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `vergelle` (
	`id` int AUTO_INCREMENT NOT NULL,
	`cliente` varchar(255) NOT NULL,
	`dataConsegna` timestamp NOT NULL,
	`diametro` varchar(50) NOT NULL,
	`tipoVergella` enum('1370','610') NOT NULL,
	`colata` varchar(100) NOT NULL,
	`tempra` varchar(50) NOT NULL,
	`pesoNetto` varchar(50) NOT NULL,
	`allungamento` varchar(50),
	`caricoMeccanico` varchar(50),
	`iacs` varchar(50),
	`resistivita` varchar(50),
	`note` text,
	`createdById` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `vergelle_id` PRIMARY KEY(`id`)
);
