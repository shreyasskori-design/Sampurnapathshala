ALTER TABLE `programmes` ADD `intakes` longtext DEFAULT ('[]') NOT NULL;--> statement-breakpoint
ALTER TABLE `programmes` ADD `tuition` varchar(120) DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `programmes` ADD `researched_on` date;