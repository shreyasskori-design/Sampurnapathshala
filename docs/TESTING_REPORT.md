# Testing report

25 December 2026. Tested on a development machine with a production build, a local MariaDB 10.11 database, a test mail server and Chromium. The main paths were then repeated on the Hostinger test site. **Nothing has been tested with a real email provider.**

## Results

| Check | Result |
|---|---|
| Unit tests | 32 of 32 passed |
| Browser tests: forms, newsletter, events, email | 14 of 14 passed |
| Browser tests: security | 7 of 7 passed |
| Browser tests: dashboard, leads, content, banners, settings | 23 of 23 passed |
| Browser tests: pages, search, SEO, accessibility, WhatsApp, phone | 16 of 16 passed |
| Type check, code check, production build | Passed |
| Known vulnerabilities in packages the site runs on (`npm audit --omit=dev`) | 0 |
| Clean install with an empty database | Built without a database, then created its tables, 41 universities and first owner account |
| Backup and restore | A backup was restored into an empty database, and five content tables matched exactly |
| `www` address | Redirects to the root address |

## On the Hostinger test site

| Check | Result |
|---|---|
| Build and start on Hostinger, Node.js 22 | Passed after switching the build to Webpack |
| Database connection, tables and starting content | Passed |
| 56 public pages and files | All loaded. A missing page returns 404 |
| Hidden from search engines, HTTPS and security headers | Passed |
| Contact enquiry, saved and shown in the dashboard | Passed |
| First sign-in and forced password change | Passed |
| All 20 dashboard pages | All loaded |
| Enquiry status and note | Saved |
| Banner added, shown on the home page, and deleted | Passed |
| 3.2 MB picture uploaded and deleted | Passed |
| Real address: 60 pages and files, SSL, `http` and `www` redirects, enquiry form | Passed on 26 December 2026 |
| Email | Queued, waiting for the Google app password |

The consultation, newsletter and event forms were tested locally only.

## What the browser tests cover

- **Forms:** empty and invalid input, three-step consultation, unfinished leads, popup, newsletter confirm and unsubscribe, event capacity.
- **Email:** team alert and student reply arrive, injected markup is escaped, and leads survive a mail outage.
- **Security:** requests from other sites, spam traps, SQL injection text, rate limits, headers, closed dashboard, blocked repeat sign-ins.
- **Dashboard:** forced password change, lead status, assignment, notes, scheduling in Indian time, CSV export, erasure, adding, editing and deleting content, picture upload, roles, banner dates, services, page text, founder profile, legal drafts.
- **Pages:** every page and internal link, titles, structured data, sitemap, filters, no sideways scrolling at 320, 390, 820 and 1366 pixels, use without JavaScript, reduced motion, keyboard use, and automated WCAG 2.1 AA checks on 20 pages.

## Speed (Lighthouse 12, local)

| Page | Performance | Accessibility | Best practices | SEO | Largest paint | Layout shift |
|---|---|---|---|---|---|---|
| Home, phone, with the services section | 94 (one run) | 100 | 100 | 100 | 2.9 s | 0 |
| Services, phone | 96 (one run) | 100 | 100 | 100 | 2.7 s | 0 |
| Universities, phone (measured earlier) | 92 to 94 | 100 | 100 | 100 | 3.0 to 3.1 s | 0 |
| Germany, phone (measured earlier), with photograph | 92 | 100 | 100 | 100 | 2.9 s | 0 |
| Consultation, phone (measured earlier) | 92 | 100 | 100 | 100 | 2.6 s | 0 |
| Home, desktop (measured earlier) | 100 | 100 | 100 | 100 | 0.7 s | 0 |

The phone figures simulate a slow phone on slow 4G. Google's "good" mark for largest paint is 2.5 s, which the simulated phone does not reach. Measure again on the live server.

## Problems found and fixed

- The home page globe kept phones busy. Home scored 57 before the fix.
- The footer jumped while the university list loaded.
- The home page failed when no destination existed.
- Low contrast during one animation, and sideways scrolling on the privacy page at 390 pixels.
- Saved dashboard values did not refresh, and edits could be lost if made before the page was ready.
- Messages gave up after six tries while the email password was missing. They now wait.
- A security header would have forced HTTPS on every company subdomain. It now covers this site only.

## Needs attention

- Safari and Firefox were not available here. Check iPhone Safari in particular.
- Automated checks do not replace a person using a screen reader.
- No load test was run.
- The backup script has not been run on Hostinger.
- Turnstile, Google Analytics, the embedded map and Google email need accounts or a live address, and are untested against the real services.
- Fees, visa rules and scholarship dates were taken from official pages on 25 December 2026 and need a person's review.
- The dashboard has no two-step sign-in. Use long, unique passwords.

## Waiting on others

An email app password, and the items in [CONTENT_REQUIREMENTS.md](CONTENT_REQUIREMENTS.md).
