CREATE TABLE `appointments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`enquiry_id` int NOT NULL,
	`counsellor_id` int,
	`starts_at` datetime(3) NOT NULL,
	`mode` varchar(20) NOT NULL DEFAULT 'phone',
	`details` text NOT NULL DEFAULT (''),
	`status` varchar(20) NOT NULL DEFAULT 'scheduled',
	`created_at` datetime(3) NOT NULL DEFAULT (utc_timestamp(3)),
	CONSTRAINT `appointments_id` PRIMARY KEY(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
CREATE TABLE `articles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(191) NOT NULL,
	`title` varchar(255) NOT NULL,
	`category` varchar(60) NOT NULL,
	`excerpt` text NOT NULL DEFAULT (''),
	`body` mediumtext NOT NULL DEFAULT (''),
	`image_url` text,
	`image_credit` text,
	`author` varchar(255) NOT NULL DEFAULT 'Sampurna Pathshala',
	`sources` longtext NOT NULL DEFAULT ('[]'),
	`published` boolean NOT NULL DEFAULT false,
	`published_at` datetime(3),
	`updated_at` datetime(3) NOT NULL DEFAULT (utc_timestamp(3)),
	CONSTRAINT `articles_id` PRIMARY KEY(`id`),
	CONSTRAINT `articles_slug_unique` UNIQUE(`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
CREATE TABLE `audit_log` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int,
	`action` text NOT NULL,
	`target` text NOT NULL DEFAULT (''),
	`created_at` datetime(3) NOT NULL DEFAULT (utc_timestamp(3)),
	CONSTRAINT `audit_log_id` PRIMARY KEY(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
CREATE TABLE `banners` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`placement` enum('notice','promo') NOT NULL DEFAULT 'promo',
	`body` text NOT NULL DEFAULT (''),
	`link_label` varchar(80) NOT NULL DEFAULT '',
	`link_url` varchar(500) NOT NULL DEFAULT '',
	`image_url` text,
	`starts_at` datetime(3),
	`ends_at` datetime(3),
	`sort_order` int NOT NULL DEFAULT 100,
	`published` boolean NOT NULL DEFAULT false,
	`updated_at` datetime(3) NOT NULL DEFAULT (utc_timestamp(3)),
	CONSTRAINT `banners_id` PRIMARY KEY(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
CREATE TABLE `countries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(191) NOT NULL,
	`name` varchar(255) NOT NULL,
	`capital` text NOT NULL DEFAULT (''),
	`currency` varchar(20) NOT NULL DEFAULT '',
	`summary` text NOT NULL DEFAULT (''),
	`image_url` text,
	`image_credit` text,
	`why_study` longtext NOT NULL DEFAULT ('[]'),
	`education_system` text NOT NULL DEFAULT (''),
	`popular_courses` longtext NOT NULL DEFAULT ('[]'),
	`admission_requirements` text NOT NULL DEFAULT (''),
	`english_requirements` text NOT NULL DEFAULT (''),
	`tuition` text NOT NULL DEFAULT (''),
	`living_costs` text NOT NULL DEFAULT (''),
	`scholarships` text NOT NULL DEFAULT (''),
	`visa` text NOT NULL DEFAULT (''),
	`post_study_work` text NOT NULL DEFAULT (''),
	`timeline` longtext NOT NULL DEFAULT ('[]'),
	`faqs` longtext NOT NULL DEFAULT ('[]'),
	`sources` longtext NOT NULL DEFAULT ('[]'),
	`checked_on` date,
	`sort_order` int NOT NULL DEFAULT 100,
	`published` boolean NOT NULL DEFAULT true,
	`updated_at` datetime(3) NOT NULL DEFAULT (utc_timestamp(3)),
	CONSTRAINT `countries_id` PRIMARY KEY(`id`),
	CONSTRAINT `countries_slug_unique` UNIQUE(`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
CREATE TABLE `courses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(191) NOT NULL,
	`name` varchar(255) NOT NULL,
	`summary` text NOT NULL DEFAULT (''),
	`overview` text NOT NULL DEFAULT (''),
	`levels` longtext NOT NULL DEFAULT ('[]'),
	`specialisations` longtext NOT NULL DEFAULT ('[]'),
	`entry_profile` text NOT NULL DEFAULT (''),
	`careers` longtext NOT NULL DEFAULT ('[]'),
	`good_to_know` text NOT NULL DEFAULT (''),
	`sort_order` int NOT NULL DEFAULT 100,
	`published` boolean NOT NULL DEFAULT true,
	`updated_at` datetime(3) NOT NULL DEFAULT (utc_timestamp(3)),
	CONSTRAINT `courses_id` PRIMARY KEY(`id`),
	CONSTRAINT `courses_slug_unique` UNIQUE(`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
CREATE TABLE `email_outbox` (
	`id` int AUTO_INCREMENT NOT NULL,
	`dedupe_key` varchar(100),
	`recipient` text NOT NULL,
	`reply_to` text,
	`subject` text NOT NULL,
	`html` mediumtext NOT NULL,
	`text` text NOT NULL,
	`status` varchar(20) NOT NULL DEFAULT 'queued',
	`attempts` int NOT NULL DEFAULT 0,
	`last_error` text,
	`next_attempt_at` datetime(3) NOT NULL DEFAULT (utc_timestamp(3)),
	`created_at` datetime(3) NOT NULL DEFAULT (utc_timestamp(3)),
	`sent_at` datetime(3),
	CONSTRAINT `email_outbox_id` PRIMARY KEY(`id`),
	CONSTRAINT `email_outbox_dedupe_key_unique` UNIQUE(`dedupe_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
CREATE TABLE `enquiries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`reference` varchar(20) NOT NULL,
	`submission_id` varchar(36) NOT NULL,
	`kind` varchar(60) NOT NULL,
	`status` enum('new','contacted','counselling_scheduled','profile_evaluated','university_shortlisted','application_initiated','offer_received','visa_process','enrolled','closed') NOT NULL DEFAULT 'new',
	`name` varchar(255) NOT NULL,
	`email` varchar(254) NOT NULL,
	`phone` text NOT NULL,
	`whatsapp` text NOT NULL DEFAULT (''),
	`city` varchar(191) NOT NULL DEFAULT '',
	`qualification` text NOT NULL DEFAULT (''),
	`score` text NOT NULL DEFAULT (''),
	`destination` text NOT NULL DEFAULT (''),
	`course` text NOT NULL DEFAULT (''),
	`degree` text NOT NULL DEFAULT (''),
	`intake` text NOT NULL DEFAULT (''),
	`english_test` text NOT NULL DEFAULT (''),
	`work_experience` text NOT NULL DEFAULT (''),
	`budget` text NOT NULL DEFAULT (''),
	`preferred_date` date,
	`message` text NOT NULL DEFAULT (''),
	`subject` text NOT NULL DEFAULT (''),
	`source_path` text NOT NULL DEFAULT (''),
	`utm` longtext NOT NULL DEFAULT ('{}'),
	`consent_text` text NOT NULL,
	`consent_at` datetime(3) NOT NULL DEFAULT (utc_timestamp(3)),
	`complete` boolean NOT NULL DEFAULT true,
	`marketing_consent` boolean NOT NULL DEFAULT false,
	`assigned_to` int,
	`follow_up_on` date,
	`created_at` datetime(3) NOT NULL DEFAULT (utc_timestamp(3)),
	`updated_at` datetime(3) NOT NULL DEFAULT (utc_timestamp(3)),
	CONSTRAINT `enquiries_id` PRIMARY KEY(`id`),
	CONSTRAINT `enquiries_reference_unique` UNIQUE(`reference`),
	CONSTRAINT `enquiries_submission_id_unique` UNIQUE(`submission_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
CREATE TABLE `enquiry_notes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`enquiry_id` int NOT NULL,
	`user_id` int,
	`kind` varchar(60) NOT NULL DEFAULT 'note',
	`body` mediumtext NOT NULL,
	`created_at` datetime(3) NOT NULL DEFAULT (utc_timestamp(3)),
	CONSTRAINT `enquiry_notes_id` PRIMARY KEY(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
CREATE TABLE `error_log` (
	`id` int AUTO_INCREMENT NOT NULL,
	`scope` text NOT NULL,
	`message` text NOT NULL,
	`created_at` datetime(3) NOT NULL DEFAULT (utc_timestamp(3)),
	CONSTRAINT `error_log_id` PRIMARY KEY(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
CREATE TABLE `event_registrations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`event_id` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`email` varchar(254) NOT NULL,
	`phone` text NOT NULL,
	`city` varchar(191) NOT NULL DEFAULT '',
	`attended` boolean NOT NULL DEFAULT false,
	`consent_text` text NOT NULL,
	`created_at` datetime(3) NOT NULL DEFAULT (utc_timestamp(3)),
	CONSTRAINT `event_registrations_id` PRIMARY KEY(`id`),
	CONSTRAINT `event_registrations_unique` UNIQUE(`event_id`,`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
CREATE TABLE `events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(191) NOT NULL,
	`title` varchar(255) NOT NULL,
	`kind` varchar(60) NOT NULL,
	`summary` text NOT NULL DEFAULT (''),
	`body` mediumtext NOT NULL DEFAULT (''),
	`starts_at` datetime(3) NOT NULL,
	`ends_at` datetime(3),
	`mode` varchar(20) NOT NULL DEFAULT 'online',
	`location` text NOT NULL DEFAULT (''),
	`meeting_url` text NOT NULL DEFAULT (''),
	`capacity` int,
	`is_demo` boolean NOT NULL DEFAULT false,
	`published` boolean NOT NULL DEFAULT false,
	`updated_at` datetime(3) NOT NULL DEFAULT (utc_timestamp(3)),
	CONSTRAINT `events_id` PRIMARY KEY(`id`),
	CONSTRAINT `events_slug_unique` UNIQUE(`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
CREATE TABLE `legal_pages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(191) NOT NULL,
	`title` varchar(255) NOT NULL,
	`intro` text NOT NULL DEFAULT (''),
	`body` mediumtext NOT NULL DEFAULT (''),
	`reviewed` boolean NOT NULL DEFAULT false,
	`sort_order` int NOT NULL DEFAULT 100,
	`updated_at` datetime(3) NOT NULL DEFAULT (utc_timestamp(3)),
	CONSTRAINT `legal_pages_id` PRIMARY KEY(`id`),
	CONSTRAINT `legal_pages_slug_unique` UNIQUE(`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
CREATE TABLE `media` (
	`id` varchar(36) NOT NULL,
	`filename` text NOT NULL,
	`mime` varchar(60) NOT NULL,
	`width` int NOT NULL,
	`height` int NOT NULL,
	`alt` text NOT NULL DEFAULT (''),
	`data` mediumblob NOT NULL,
	`created_at` datetime(3) NOT NULL DEFAULT (utc_timestamp(3)),
	CONSTRAINT `media_id` PRIMARY KEY(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
CREATE TABLE `page_views` (
	`day` date NOT NULL,
	`path` varchar(255) NOT NULL,
	`views` int NOT NULL DEFAULT 1,
	CONSTRAINT `page_views_day_path_pk` PRIMARY KEY(`day`,`path`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
CREATE TABLE `programmes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`university_id` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`area` varchar(60) NOT NULL,
	`level` varchar(40) NOT NULL,
	`duration` text NOT NULL DEFAULT (''),
	`url` text NOT NULL DEFAULT (''),
	CONSTRAINT `programmes_id` PRIMARY KEY(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
CREATE TABLE `rate_limits` (
	`key` varchar(191) NOT NULL,
	`count` int NOT NULL DEFAULT 1,
	`reset_at` datetime(3) NOT NULL,
	CONSTRAINT `rate_limits_key` PRIMARY KEY(`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
CREATE TABLE `scholarships` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(191) NOT NULL,
	`name` varchar(255) NOT NULL,
	`provider` text NOT NULL DEFAULT (''),
	`country_id` int,
	`level` text NOT NULL DEFAULT (''),
	`amount` text NOT NULL DEFAULT (''),
	`deadline` text NOT NULL DEFAULT (''),
	`eligibility` text NOT NULL DEFAULT (''),
	`url` text NOT NULL DEFAULT (''),
	`checked_on` date,
	`published` boolean NOT NULL DEFAULT true,
	`updated_at` datetime(3) NOT NULL DEFAULT (utc_timestamp(3)),
	CONSTRAINT `scholarships_id` PRIMARY KEY(`id`),
	CONSTRAINT `scholarships_slug_unique` UNIQUE(`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
CREATE TABLE `services` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(191) NOT NULL,
	`name` varchar(255) NOT NULL,
	`stage` enum('plan','apply','fund','visa','travel') NOT NULL DEFAULT 'plan',
	`delivery` enum('own','partners') NOT NULL DEFAULT 'own',
	`summary` text NOT NULL DEFAULT (''),
	`body` mediumtext NOT NULL DEFAULT (''),
	`sort_order` int NOT NULL DEFAULT 100,
	`published` boolean NOT NULL DEFAULT true,
	`updated_at` datetime(3) NOT NULL DEFAULT (utc_timestamp(3)),
	CONSTRAINT `services_id` PRIMARY KEY(`id`),
	CONSTRAINT `services_slug_unique` UNIQUE(`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
CREATE TABLE `sessions` (
	`token_hash` varchar(64) NOT NULL,
	`user_id` int NOT NULL,
	`expires_at` datetime(3) NOT NULL,
	`created_at` datetime(3) NOT NULL DEFAULT (utc_timestamp(3)),
	CONSTRAINT `sessions_token_hash` PRIMARY KEY(`token_hash`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
CREATE TABLE `settings` (
	`key` varchar(191) NOT NULL,
	`value` longtext NOT NULL,
	`updated_at` datetime(3) NOT NULL DEFAULT (utc_timestamp(3)),
	CONSTRAINT `settings_key` PRIMARY KEY(`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
CREATE TABLE `subscribers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(254) NOT NULL,
	`name` varchar(255) NOT NULL,
	`country` text NOT NULL DEFAULT (''),
	`status` varchar(20) NOT NULL DEFAULT 'pending',
	`token` varchar(64) NOT NULL,
	`consent_text` text NOT NULL,
	`created_at` datetime(3) NOT NULL DEFAULT (utc_timestamp(3)),
	`confirmed_at` datetime(3),
	`unsubscribed_at` datetime(3),
	CONSTRAINT `subscribers_id` PRIMARY KEY(`id`),
	CONSTRAINT `subscribers_email_unique` UNIQUE(`email`),
	CONSTRAINT `subscribers_token_unique` UNIQUE(`token`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
CREATE TABLE `testimonials` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`destination` text NOT NULL DEFAULT (''),
	`university` text NOT NULL DEFAULT (''),
	`course` text NOT NULL DEFAULT (''),
	`quote` text NOT NULL,
	`story` text NOT NULL DEFAULT (''),
	`photo_url` text,
	`video_url` text NOT NULL DEFAULT (''),
	`permission_on_file` boolean NOT NULL DEFAULT false,
	`is_demo` boolean NOT NULL DEFAULT true,
	`sort_order` int NOT NULL DEFAULT 100,
	`published` boolean NOT NULL DEFAULT false,
	`updated_at` datetime(3) NOT NULL DEFAULT (utc_timestamp(3)),
	CONSTRAINT `testimonials_id` PRIMARY KEY(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
CREATE TABLE `universities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(191) NOT NULL,
	`name` varchar(255) NOT NULL,
	`country_id` int NOT NULL,
	`city` varchar(191) NOT NULL DEFAULT '',
	`website` text NOT NULL DEFAULT (''),
	`relationship` enum('partner','guidance','discussion') NOT NULL DEFAULT 'guidance',
	`partner_verified_on` date,
	`partner_evidence` text NOT NULL DEFAULT (''),
	`image_url` text,
	`image_credit` text,
	`overview` text NOT NULL DEFAULT (''),
	`levels` longtext NOT NULL DEFAULT ('[]'),
	`areas` longtext NOT NULL DEFAULT ('[]'),
	`intakes` longtext NOT NULL DEFAULT ('[]'),
	`tuition_min` int,
	`tuition_max` int,
	`currency` varchar(20) NOT NULL DEFAULT '',
	`tuition_note` text NOT NULL DEFAULT (''),
	`entry_requirements` text NOT NULL DEFAULT (''),
	`english_requirements` text NOT NULL DEFAULT (''),
	`deadlines` text NOT NULL DEFAULT (''),
	`scholarships` text NOT NULL DEFAULT (''),
	`sources` longtext NOT NULL DEFAULT ('[]'),
	`checked_on` date,
	`featured` boolean NOT NULL DEFAULT false,
	`published` boolean NOT NULL DEFAULT true,
	`updated_at` datetime(3) NOT NULL DEFAULT (utc_timestamp(3)),
	CONSTRAINT `universities_id` PRIMARY KEY(`id`),
	CONSTRAINT `universities_slug_unique` UNIQUE(`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(254) NOT NULL,
	`name` varchar(255) NOT NULL,
	`password_hash` text NOT NULL,
	`role` enum('owner','admin','counsellor','editor') NOT NULL DEFAULT 'counsellor',
	`active` boolean NOT NULL DEFAULT true,
	`must_change_password` boolean NOT NULL DEFAULT true,
	`last_login_at` datetime(3),
	`created_at` datetime(3) NOT NULL DEFAULT (utc_timestamp(3)),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_email_unique` UNIQUE(`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
--> statement-breakpoint
ALTER TABLE `appointments` ADD CONSTRAINT `appointments_enquiry_id_enquiries_id_fk` FOREIGN KEY (`enquiry_id`) REFERENCES `enquiries`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `appointments` ADD CONSTRAINT `appointments_counsellor_id_users_id_fk` FOREIGN KEY (`counsellor_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `audit_log` ADD CONSTRAINT `audit_log_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `enquiries` ADD CONSTRAINT `enquiries_assigned_to_users_id_fk` FOREIGN KEY (`assigned_to`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `enquiry_notes` ADD CONSTRAINT `enquiry_notes_enquiry_id_enquiries_id_fk` FOREIGN KEY (`enquiry_id`) REFERENCES `enquiries`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `enquiry_notes` ADD CONSTRAINT `enquiry_notes_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `event_registrations` ADD CONSTRAINT `event_registrations_event_id_events_id_fk` FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `programmes` ADD CONSTRAINT `programmes_university_id_universities_id_fk` FOREIGN KEY (`university_id`) REFERENCES `universities`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `scholarships` ADD CONSTRAINT `scholarships_country_id_countries_id_fk` FOREIGN KEY (`country_id`) REFERENCES `countries`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sessions` ADD CONSTRAINT `sessions_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `universities` ADD CONSTRAINT `universities_country_id_countries_id_fk` FOREIGN KEY (`country_id`) REFERENCES `countries`(`id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `appointments_starts_idx` ON `appointments` (`starts_at`);--> statement-breakpoint
CREATE INDEX `email_outbox_due_idx` ON `email_outbox` (`status`,`next_attempt_at`);--> statement-breakpoint
CREATE INDEX `enquiries_status_idx` ON `enquiries` (`status`);--> statement-breakpoint
CREATE INDEX `enquiries_created_idx` ON `enquiries` (`created_at`);--> statement-breakpoint
CREATE INDEX `enquiries_email_idx` ON `enquiries` (`email`);--> statement-breakpoint
CREATE INDEX `enquiry_notes_enquiry_idx` ON `enquiry_notes` (`enquiry_id`);--> statement-breakpoint
CREATE INDEX `programmes_university_idx` ON `programmes` (`university_id`);--> statement-breakpoint
CREATE INDEX `programmes_area_idx` ON `programmes` (`area`);--> statement-breakpoint
CREATE INDEX `sessions_user_idx` ON `sessions` (`user_id`);--> statement-breakpoint
CREATE INDEX `universities_country_idx` ON `universities` (`country_id`);