# Progress

Updated 25 December 2026

| Phase | State |
|---|---|
| Research and starting content | Done. Three countries have gaps |
| Brand and design system | Done. Logo redraw awaits approval |
| Public website, with 15 services and WhatsApp | Done |
| Forms, email queue, newsletter | Done. Awaits a real email account |
| Dashboard: leads, content, services, banners, page text, legal pages | Done |
| MySQL database, migrations, backup and restore | Running on Hostinger. Backup script not yet scheduled there |
| SEO, accessibility, security | Done on the development machine |
| Testing | Done in Chromium. Safari and Firefox pending |
| Legal pages | Drafted. Lawyer's review pending |
| Company content | Waiting. See [CONTENT_REQUIREMENTS.md](CONTENT_REQUIREMENTS.md) |
| Hostinger inspection | Done. The plan supports the site |
| DNS inspection | SPF added and DMARC relaxed on 25 December 2026, both live. DKIM awaits the key from Google Admin |
| Test site on Hostinger | Live on a temporary address, hidden from search engines. Forms and dashboard tested |
| Website email | Awaits a Google app password |
| Own domain | Not connected. Needs the owner's approval of the test site |

## Decisions made

- Host on the existing Hostinger Unlimited plan. MySQL on the same plan, not Supabase.
- Send email through Google Workspace.
- GoDaddy stays registrar and DNS host. No nameserver change.
- Sample stories and events were removed. Empty sections stay hidden.

## Decisions needed

1. Approval of the test site, then of connecting the domain.
2. The DKIM key from Google Admin, and a Google app password.
3. Which lawyer will review the legal pages, and the refund terms.

## Next phase

Add company content, connect website email, then connect the domain.
