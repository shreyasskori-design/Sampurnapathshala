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
| Website on Hostinger | Live at https://sampurnapathshala.com since 26 December 2026, with SSL |
| Website email | Awaits a Google app password |
| Search engines | Open since 26 December 2026, approved by Shreyas. University pages with no entry requirements and no programme list are marked noindex and left out of the sitemap |

## Decisions made

- Host on the existing Hostinger Unlimited plan. MySQL on the same plan, not Supabase.
- Send email through Google Workspace.
- GoDaddy stays registrar and DNS host. No nameserver change.
- Sample stories and events were removed. Empty sections stay hidden.

## University directory, 26 December 2026

- 674 universities and colleges in 29 countries, from the lists Shreyas supplied. All are "Available for student guidance". The main list is headed "represented by KC Overseas Education", so it is not proof of an agreement with this company. Where each entry came from is in its private "partner evidence" field.
- US figures come from the College Scorecard. Elsewhere, levels and subjects come from official pages, Wikipedia and the Research Organization Registry. Most new entries have no fees or entry requirements yet.
- `RESEARCH_VERSION` in `src/db/setup.ts` makes a live site load new rows from `src/content/seed` once. It adds missing rows, levels and subjects, and leaves other edits alone.
- Left out, with reasons: `/mnt/project-files/research/universities-left-out.md`.

- Marketing started on 26 December 2026: see `MARKETING_PLAN.md`. Countries with 8 or more universities have a list page at `/destinations/<country>/universities`. `src/lib/indexnow.ts` tells Bing about changed pages.

- Lead pipeline, follow-up dates, sources, sign-up target and optional emails to students: see `LEAD_FOLLOW_UP.md`. Emails to students are off until Shreyas switches them on.

## Decisions needed

1. Google Search Console: done on 26 December 2026, verified through the existing DNS record, sitemap submitted.
2. The DKIM key from Google Admin, and a Google app password.
3. Which lawyer will review the legal pages, and the refund terms.

## Next phase

Connect website email, and finish the legal pages and DKIM.

## Course lists, started 28 December 2026

- One file per university in `src/content/programmes`. `kind: "courses"` lists named courses from the university's own site, with start months and the international tuition fee where the page states them. `kind: "subjects"` lists the subjects of recent US degrees, from the College Scorecard.
- A new or changed file loads by itself at the next start (`src/db/programmes.ts`). It replaces rows from earlier files and keeps courses that staff added or edited.
- Values that a page does not state stay empty and show as "Ask us". Never fill them by guessing.
- Shreyas's rule: show tuition fees, and never mention universities' application fees, not even to say there are none.
- The scripts that read the sites are in the project files, `research/course-reader`.
