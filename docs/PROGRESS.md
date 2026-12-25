# Progress

Updated 25 December 2026

| Phase | State |
|---|---|
| Research and starting content | Done. Three countries have gaps |
| Brand and design system | Done. Logo redraw awaits approval |
| Public website, with 15 services and WhatsApp | Done |
| Forms, email queue, newsletter | Done. Awaits a real email account |
| Dashboard: leads, content, services, banners, page text, legal pages | Done |
| MySQL database, migrations, backup and restore | Done on MariaDB. Not yet run on Hostinger |
| SEO, accessibility, security | Done on the development machine |
| Testing | Done in Chromium. Safari and Firefox pending |
| Legal pages | Drafted. Lawyer's review pending |
| Company content | Waiting. See [CONTENT_REQUIREMENTS.md](CONTENT_REQUIREMENTS.md) |
| Hostinger inspection | Done. The plan supports the site |
| DNS inspection | Done. SPF missing, no DKIM key found, DMARC too strict. Changes await approval |
| Deployment | Awaits approval to create the app and database |

## Decisions made

- Host on the existing Hostinger Unlimited plan. MySQL on the same plan, not Supabase.
- Send email through Google Workspace.
- GoDaddy stays registrar and DNS host. No nameserver change.
- Sample stories and events were removed. Empty sections stay hidden.

## Decisions needed

1. Approval of the DNS changes, and the DKIM key from Google Admin.
2. Approval to create the Hostinger app and database, and to connect GitHub.
3. Which lawyer will review the legal pages, and the refund terms.

## Next phase

Deploy to a temporary Hostinger address, test there, add company content, then connect the domain.
