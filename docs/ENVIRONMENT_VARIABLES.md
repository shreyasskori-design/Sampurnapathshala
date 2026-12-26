# Environment variables

Enter these in the host's settings panel. Never commit real values. Names starting `NEXT_PUBLIC_` are visible to visitors and need a new deployment after a change.

| Name | Needed | What to enter |
|---|---|---|
| `DATABASE_URL` | Yes | `mysql://user:password@127.0.0.1:3306/name`. Hostinger's **Add to app** button fills it in. Use `127.0.0.1`, not `localhost` |
| `DATABASE_SSL` | No | Leave unset or `false` on Hostinger, where the database is on the same machine. `true` for a database elsewhere |
| `DATABASE_CA_CERT` | No | Certificate for a database elsewhere |
| `DATABASE_SSL_STRICT` | No | `false` encrypts without checking the server's identity. Use only if the certificate cannot be entered |
| `NEXT_PUBLIC_SITE_URL` | Yes | `https://sampurnapathshala.com` |
| `HIDE_FROM_SEARCH` | No | `true` keeps the real address out of search engines until launch. Remove it and redeploy to launch |
| `APP_SECRET` | No | At least 32 random characters. Left out, the site makes a private key from `DATABASE_URL` |
| `AUTO_MIGRATE` | First start | `true` creates tables and fills empty ones when the server starts. Safe to leave on |
| `ADMIN_EMAIL` | First start | Email of the first dashboard owner |
| `ADMIN_INITIAL_PASSWORD` | First start | A long temporary password. It must be changed at first sign-in. Remove it afterwards |
| `ADMIN_RESET_PASSWORD` | Owner forgot the password and email is not set up | A new temporary password, 12 characters or more, for `ADMIN_EMAIL`. Works once, at the next start, and must be changed at sign-in. Remove it afterwards |
| `SMTP_HOST`, `SMTP_PORT` | For email | `smtp.gmail.com` and `465` |
| `SMTP_USER`, `SMTP_PASSWORD` | For email | The company mailbox and a Google app password made for this website, never the normal password |
| `RESEND_API_KEY` | No | Only if the company chooses Resend instead. Replaces SMTP |
| `MAIL_FROM` | With email | `Sampurna Pathshala <info@sampurnapathshala.com>` |
| `LEADS_NOTIFY_TO` | With email | Where new enquiry alerts go |
| `CRON_SECRET` | If using cron | Long random text for `/api/cron/outbox` |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | No | Cloudflare Turnstile. Set both or neither |
| `NEXT_PUBLIC_GA_ID` | No | Google Analytics. Loads only after a visitor accepts cookies |
| `GOOGLE_SITE_VERIFICATION` | No | Google Search Console code |
| `DATABASE_POOL_SIZE` | No | Default 8. Hostinger allows 75 per database user |
| `BACKUP_DIR`, `BACKUP_KEEP_DAYS` | For `npm run backup` | Default `backups` and 14 |
| `TRUSTED_PROXY_HOPS` | No | Default 1. Set 2 if Cloudflare's proxy sits in front of the host |

Without an email option, enquiries are still saved and messages wait in the queue.
