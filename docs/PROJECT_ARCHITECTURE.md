# Architecture

One Next.js 16 application serves the public website, the staff dashboard and the form endpoints. It stores everything, including uploaded pictures, in one MySQL database on the same Hostinger plan, so there is no file storage to manage or lose when the host redeploys.

| Part | Choice | Why |
|---|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript | Pages are rendered on the server, which suits search engines and slow phones |
| Styling | Tailwind CSS 4 with tokens in `src/app/globals.css` | One place for colours and type |
| Database | MySQL through Drizzle ORM | Included in the Hostinger plan. Works on MySQL 8 and MariaDB. Every query is parameterised |
| Forms | React Hook Form, Zod | The same rules run in the browser and on the server |
| Motion | CSS, Motion, Lenis | GSAP was not needed |
| Globe and maps | d3-geo with Natural Earth outlines (public domain) | No map provider or tracking |
| Email | Google Workspace SMTP, through a database queue | An email outage never loses a lead |

## Folders

```
src/app/(site)      public pages
src/app/admin       dashboard, sign-in, server actions
src/app/api         enquiries, newsletter, registrations, views, health, cron
src/components      interface pieces, grouped by area
src/content         journey steps and starting content
src/db              schema, connection, set-up, research import
src/lib             settings, security, email, sign-in, queries, SEO
src/proxy.ts        content security policy for each request
drizzle             database migrations
tests               unit and browser tests
```

## How an enquiry travels

1. The form saves step 1 as soon as the visitor continues, with their consent, so an unfinished form is still a lead.
2. The server checks origin, spam traps, rate limit, optional Turnstile, and every field.
3. The enquiry and its two emails (team alert, student reply) are saved in one database transaction.
4. Email is sent after the response. Failures are retried every five minutes while the server is running, or by the cron address.
5. Staff see the lead in **Enquiries**, where every status change is recorded.

## Security

- Passwords are hashed with scrypt. Session tokens are stored only as hashes, in an HttpOnly, Secure, `__Host-` cookie.
- Permissions are checked again in every page, action and export.
- Content security policy with a per-request nonce, HSTS, no framing, and same-origin checks on writes.
- Rate limits on forms and sign-in. A honeypot and minimum fill time. Cloudflare Turnstile is built in and stays off until keys are set.
- Uploaded pictures are decoded and re-encoded. Other files are refused.
- CSV exports neutralise spreadsheet formulas.

| Role | Can do |
|---|---|
| Owner | Everything, including team accounts |
| Admin | Leads, exports, content, legal pages, settings, logs |
| Counsellor | Leads and consultations, no export |
| Editor | Website content only |

## Caching

Public data is cached for ten minutes and refreshed at once when it is changed in the dashboard. The cache belongs to one server process. If the site ever runs on several servers, add a shared cache handler first.

## Fit with the Hostinger plan

Read from the company's account on 25 December 2026: 3 GB memory, 2 processor cores, 50 GB disk, 600,000 files, 120 processes, Node.js 18 to 24, Next.js supported, server in India. The site uses one Node process, at most 8 database connections and one database. Nothing in it needs a paid outside service.
