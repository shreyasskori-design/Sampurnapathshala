CREATE TABLE `monthly_figures` (
	`month` varchar(7) NOT NULL,
	`metric` varchar(60) NOT NULL,
	`value` int NOT NULL,
	CONSTRAINT `monthly_figures_month_metric_pk` PRIMARY KEY(`month`,`metric`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
-- The two retired stages move to their nearest new stage before the list is shortened.
ALTER TABLE `enquiries` MODIFY COLUMN `status` enum('new','contact_attempted','contacted','qualified','counselling_scheduled','counselling_completed','application_initiated','application_submitted','offer_received','visa_process','enrolled','closed','profile_evaluated','university_shortlisted') NOT NULL DEFAULT 'new';--> statement-breakpoint
UPDATE `enquiries` SET `status` = 'qualified' WHERE `status` = 'profile_evaluated';--> statement-breakpoint
UPDATE `enquiries` SET `status` = 'counselling_completed' WHERE `status` = 'university_shortlisted';--> statement-breakpoint
ALTER TABLE `enquiries` MODIFY COLUMN `status` enum('new','contact_attempted','contacted','qualified','counselling_scheduled','counselling_completed','application_initiated','application_submitted','offer_received','visa_process','enrolled','closed') NOT NULL DEFAULT 'new';--> statement-breakpoint
ALTER TABLE `enquiries` ADD `channel` varchar(30) DEFAULT 'direct' NOT NULL;--> statement-breakpoint
ALTER TABLE `enquiries` ADD `likelihood` varchar(10) DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `enquiries` ADD `lost_reason` varchar(30) DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `enquiries` ADD `signed_up_on` date;--> statement-breakpoint
ALTER TABLE `enquiries` ADD `expected_inr` int;--> statement-breakpoint
ALTER TABLE `enquiries` ADD `received_inr` int;--> statement-breakpoint
ALTER TABLE `enquiries` ADD `attempted_at` datetime(3);--> statement-breakpoint
ALTER TABLE `enquiries` ADD `contacted_at` datetime(3);--> statement-breakpoint
ALTER TABLE `enquiries` ADD `qualified_at` datetime(3);--> statement-breakpoint
ALTER TABLE `enquiries` ADD `counselled_at` datetime(3);--> statement-breakpoint
ALTER TABLE `enquiries` ADD `applied_at` datetime(3);--> statement-breakpoint
ALTER TABLE `enquiries` ADD `submitted_at` datetime(3);--> statement-breakpoint
ALTER TABLE `enquiries` ADD `offer_at` datetime(3);--> statement-breakpoint
ALTER TABLE `enquiries` ADD `enrolled_at` datetime(3);--> statement-breakpoint
CREATE INDEX `enquiries_follow_up_idx` ON `enquiries` (`follow_up_on`);--> statement-breakpoint
-- Existing leads get the dates their stage implies, and every open lead gets a next date.
UPDATE `enquiries` SET `attempted_at` = `updated_at`, `contacted_at` = `updated_at` WHERE `status` NOT IN ('new','closed','contact_attempted');--> statement-breakpoint
UPDATE `enquiries` SET `qualified_at` = `updated_at` WHERE `status` IN ('qualified','counselling_scheduled','counselling_completed','application_initiated','application_submitted','offer_received','visa_process','enrolled');--> statement-breakpoint
UPDATE `enquiries` SET `counselled_at` = `updated_at` WHERE `status` IN ('counselling_completed','application_initiated','application_submitted','offer_received','visa_process','enrolled');--> statement-breakpoint
UPDATE `enquiries` SET `applied_at` = `updated_at` WHERE `status` IN ('application_initiated','application_submitted','offer_received','visa_process','enrolled');--> statement-breakpoint
UPDATE `enquiries` SET `submitted_at` = `updated_at`, `offer_at` = `updated_at` WHERE `status` IN ('offer_received','visa_process','enrolled');--> statement-breakpoint
UPDATE `enquiries` SET `enrolled_at` = `updated_at` WHERE `status` = 'enrolled';--> statement-breakpoint
UPDATE `enquiries` SET `follow_up_on` = DATE(utc_timestamp() + INTERVAL 330 MINUTE) WHERE `follow_up_on` IS NULL AND `status` NOT IN ('enrolled','closed');
