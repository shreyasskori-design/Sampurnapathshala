# Environment variables

Enter these in the host's settings panel. Never commit real values. Names starting `NEXT_PUBLIC_` are visible to visitors and need a new deployment after a change.

| Name | Needed | What to enter |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `DATABASE_SSL` | Yes, online | `true` |
| `DATABASE_CA_CERT` | With Supabase | Contents of the server root certificate from Supabase, Database settings |
| `DATABASE_SSL_STRICT` | No | `false` encrypts without checking the server's identity. Use only if the certificate cannot be entered |
| `NEXT_PUBLIC_SITE_URL` | Yes | `https://sampurnapathshala.com` |
| `APP_SECRET` | Yes | At least 32 random characters: `openssl rand -hex 32` |
| `AUTO_MIGRATE` | First start | `true` creates tables and fills empty ones when the server starts. Safe to leave on |
| `ADMIN_EMAIL` | First start | Email of the first dashboard owner |
| `ADMIN_INITIAL_PASSWORD` | First start | A long temporary password. It must be changed at first sign-in. Remove it afterwards |
| `RESEND_API_KEY` | One email option | Key from Resend |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` | Other email option | Mail server details. Ignored when a Resend key is set |
| `MAIL_FROM` | With email | `Sampurna Pathshala <info@sampurnapathshala.com>` |
| `LEADS_NOTIFY_TO` | With email | Where new enquiry alerts go |
| `CRON_SECRET` | If using cron | Long random text for `/api/cron/outbox` |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | No | Cloudflare Turnstile. Set both or neither |
| `NEXT_PUBLIC_GA_ID` | No | Google Analytics. Loads only after a visitor accepts cookies |
| `GOOGLE_SITE_VERIFICATION` | No | Google Search Console code |
| `DATABASE_POOL_SIZE` | No | Default 5 |
| `TRUSTED_PROXY_HOPS` | No | Default 1. Set 2 if Cloudflare's proxy sits in front of the host |

Without an email option, enquiries are still saved and messages wait in the queue.
