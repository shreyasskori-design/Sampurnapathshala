# Deployment guide

Nothing has been deployed, and no DNS record has been read or changed. Steps marked **Owner** need the company's accounts.

## 1. Check the hosting plan (Owner)

This site needs a Hostinger plan with **Node.js web apps**. [Hostinger's list](https://www.hostinger.com/support/1583661-is-node-js-supported-at-hostinger/), checked 25 December 2026, includes its Web and Cloud plans and VPS. Agency plans serve static sites only.

In hPanel, open **Websites > Add website** and look for a Node.js app option. If it is missing, ask Hostinger support before buying anything.

## 2. Create the database (Owner)

Hostinger's own managed database is MySQL, and this site uses PostgreSQL. [Supabase](https://supabase.com) is the suggested provider.

1. Create a project. Choose the Mumbai region if offered. Keep the database password in a password manager.
2. Choose **Connect > Session pooler** and copy the string (port 5432). The direct connection uses IPv6 by default and may be unreachable from the host.
3. Percent-encode symbols such as `&`, `#` and `?` in the password.
4. Download the server root certificate from **Database settings**.

Free projects [pause after about a week with little activity](https://supabase.com/kb/faqs/platform/free-project-pausing) and have [no automatic backups](https://supabase.com/kb/faqs/platform/free-plan-backups). Use a paid plan once real student details are stored.

## 3. Choose how email is sent (Owner)

Google Workspace keeps receiving company mail either way.

- **Resend:** add a sending subdomain such as `send.sampurnapathshala.com`. It gives you new records on that subdomain. Add them beside the existing ones and do not edit the main SPF, DKIM, DMARC or MX records.
- **Google Workspace SMTP:** `smtp.gmail.com`, port 465, with an app password for one mailbox. This needs no DNS change, but has sending limits.

## 4. Deploy to a temporary address

1. In hPanel, create the Node.js app and import the GitHub repository `Sampurnapathshala`, branch `main`.
2. Node version 22 or 24. Install `npm ci`, build `npm run build`, start `npm start`.
3. Enter the [environment variables](ENVIRONMENT_VARIABLES.md). For this step set `NEXT_PUBLIC_SITE_URL` to the temporary address.
4. Deploy, then open `/api/health`. It should say `{"status":"ok"}`.
5. Open `/admin`, sign in with the first owner account and set a new password.
6. Remove `ADMIN_INITIAL_PASSWORD` from the settings.
7. Send a test enquiry. Check the dashboard and both emails, then delete it.

Hostinger's steps are in [its guide](https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/). Pushing to `main` redeploys the site.

## 5. Record the DNS before touching it (Owner)

1. In GoDaddy, note which nameservers the domain uses. They decide where records are edited: GoDaddy or Hostinger. **Do not change them.**
2. In that place, save a screenshot or export of every record.
3. Mark these as **do not touch**: every `MX`, the `TXT` starting `v=spf1`, `google._domainkey`, `_dmarc`, and any `google-site-verification`.

## 6. Connect the domain

1. Connect `sampurnapathshala.com` to the app in hPanel. If it offers to reset or replace DNS records, decline and add them by hand.
2. Change only the root `A` record (and root `AAAA`, if one exists) and the `www` record, to the values hPanel shows.
3. Compare every other record with the copy from step 5.
4. Set `NEXT_PUBLIC_SITE_URL=https://sampurnapathshala.com` and redeploy.
5. Wait for the SSL certificate, then turn on the HTTPS redirect in hPanel.
6. **Check that company email still works in both directions.**

## 7. Check the live site

- `https://sampurnapathshala.com` opens, and `http://` and `www.` both redirect to it.
- `/sitemap.xml` and `/robots.txt` show the real domain.
- An enquiry, a consultation and a newsletter confirmation work from a phone.
- `/admin` asks for sign-in.
- Run [PageSpeed Insights](https://pagespeed.web.dev) on the home page.
- Add the site to Google Search Console and submit the sitemap.

## 8. Backups and care

- Keep the database provider's daily backups on. Also run `npm run backup` monthly and store the file privately. It contains student details.
- Practise restoring once, into a separate empty database, with the command the script prints.
- Uptime: point a free monitor at `/api/health`.
- If the host puts idle apps to sleep, schedule a request every 10 minutes to `/api/cron/outbox` with the header `Authorization: Bearer <CRON_SECRET>`.
- Look at **Email and logs** in the dashboard each week.
- Visa rules, fees and deadlines go stale. Recheck them before each intake and update the date shown.

## Going back

In hPanel, redeploy the previous commit. If the domain was the problem, restore the root and `www` records from the copy in step 5. Database migrations only add to the database, so older code keeps working with today's schema.

## Before announcing it

Finish the "Needed before launch" list in [CONTENT_REQUIREMENTS.md](CONTENT_REQUIREMENTS.md).
