# Database

MySQL 8 or MariaDB 10.6+, on Hostinger. The source of truth is `src/db/schema.ts`; migrations are in `drizzle/`. After changing the schema, run `npm run db:generate`, read the generated SQL, then `npm run db:migrate`. Every change to the structure is a numbered file in Git, and the database records which ones it has. Lists such as a university's subjects are stored as JSON text. Times are stored in UTC and shown in Indian time.

## Tables

| Table | Holds | Columns |
|---|---|---|
| `users` | Dashboard accounts | id, email, name, password_hash, role, active, must_change_password, last_login_at, created_at |
| `sessions` | Signed-in sessions, stored as hashes | token_hash, user_id, expires_at, created_at |
| `audit_log` | Who did what in the dashboard | id, user_id, action, target, created_at |
| `error_log` | Server errors shown in Email and logs | id, scope, message, created_at |
| `rate_limits` | Counters for forms and sign-in | key, count, reset_at |
| `countries` | Destination pages | id, slug, name, capital, currency, summary, image_url, image_credit, why_study, education_system, popular_courses, admission_requirements, english_requirements, tuition, living_costs, scholarships, visa, post_study_work, timeline, faqs, sources, checked_on, sort_order, published, updated_at |
| `universities` | University directory | id, slug, name, country_id, city, website, relationship, partner_verified_on, partner_evidence, image_url, image_credit, overview, levels, areas, intakes, tuition_min, tuition_max, currency, tuition_note, entry_requirements, english_requirements, deadlines, scholarships, sources, checked_on, featured, published, updated_at |
| `programmes` | Programmes at a university | id, university_id, title, area, level, duration, url |
| `courses` | Subject pages | id, slug, name, summary, overview, levels, specialisations, entry_profile, careers, good_to_know, sort_order, published, updated_at |
| `scholarships` | Awards with official links | id, slug, name, provider, country_id, level, amount, deadline, eligibility, url, checked_on, published, updated_at |
| `articles` | Guides | id, slug, title, category, excerpt, body, image_url, image_credit, author, sources, published, published_at, updated_at |
| `events` | Events and webinars | id, slug, title, kind, summary, body, starts_at, ends_at, mode, location, meeting_url, capacity, published, updated_at |
| `event_registrations` | People registered for an event | id, event_id, name, email, phone, city, attended, consent_text, created_at |
| `testimonials` | Student stories and their permission record | id, name, destination, university, course, quote, story, photo_url, video_url, permission_on_file, sort_order, published, updated_at |
| `services` | The services page and home section | id, slug, name, stage, delivery, summary, body, sort_order, published, updated_at |
| `banners` | Notices and home page promotions with dates | id, title, placement, body, link_label, link_url, image_url, starts_at, ends_at, sort_order, published, updated_at |
| `legal_pages` | Legal pages and the lawyer's approval | id, slug, title, intro, body, reviewed, sort_order, updated_at |
| `enquiries` | Leads, including unfinished consultations | id, reference, submission_id, kind, status, name, email, phone, whatsapp, city, qualification, score, destination, course, degree, intake, english_test, work_experience, budget, preferred_date, message, subject, source_path, utm, consent_text, consent_at, complete, marketing_consent, assigned_to, follow_up_on, channel, likelihood, lost_reason, signed_up_on, travelled_on, expected_inr, received_inr, attempted_at, contacted_at, qualified_at, counselled_at, applied_at, submitted_at, offer_at, enrolled_at, created_at, updated_at |
| `enquiry_notes` | Notes and status history on a lead | id, enquiry_id, user_id, kind, body, created_at |
| `appointments` | Scheduled consultations | id, enquiry_id, counsellor_id, starts_at, mode, details, status, created_at |
| `subscribers` | Newsletter list and consent | id, email, name, country, status, token, consent_text, created_at, confirmed_at, unsubscribed_at |
| `email_outbox` | Email waiting, sent or failed | id, dedupe_key, recipient, reply_to, subject, html, text, status, attempts, last_error, next_attempt_at, created_at, sent_at |
| `push_devices` | Phones on which staff switched alerts on | id, user_id, endpoint, p256dh, auth, label, created_at |
| `push_alerts` | What was already announced, kept for 30 days | key, created_at |
| `settings` | Contact details, map, home and About text, founder, popup | key, value, updated_at |
| `media` | Uploaded pictures | id, filename, mime, width, height, alt, data, created_at |
| `monthly_figures` | Spend, followers and other figures typed in each month | month, metric, value |
| `page_views` | Daily page counts, without visitor identity | day, path, views |

## Links between tables

| From | To | When the target is deleted |
|---|---|---|
| `sessions.user_id` | `users` | Deleted with it |
| `audit_log.user_id` | `users` | Kept, link cleared |
| `universities.country_id` | `countries` | Deletion refused |
| `programmes.university_id` | `universities` | Deleted with it |
| `scholarships.country_id` | `countries` | Kept, link cleared |
| `event_registrations.event_id` | `events` | Deleted with it |
| `enquiries.assigned_to` | `users` | Kept, link cleared |
| `enquiry_notes.enquiry_id` | `enquiries` | Deleted with it |
| `enquiry_notes.user_id` | `users` | Kept, link cleared |
| `appointments.enquiry_id` | `enquiries` | Deleted with it |
| `appointments.counsellor_id` | `users` | Kept, link cleared |

## Fixed lists

- `role`: owner, admin, counsellor, editor
- `relationship`: partner, guidance, discussion
- `services.stage`: plan, apply, fund, visa, travel. `services.delivery`: own, partners
- `banners.placement`: notice, promo
- `enquiry_status`: new, contact_attempted, contacted, qualified, counselling_scheduled, counselling_completed, application_initiated, application_submitted, offer_received, visa_process, enrolled, closed

## Personal data

Student details are in `enquiries`, `enquiry_notes`, `appointments`, `event_registrations`, `subscribers` and `email_outbox`. **Erase** on a lead removes its enquiry, notes, consultations, stored email and any subscription made with the tick box on its form. Nothing is deleted on a timer, because the company has not yet set a retention period.
