# Deployment guide

Everything runs on the company's existing Hostinger Unlimited plan (to 21 December 2028). Nothing extra has to be bought. Steps marked **Owner** need a person signed in to the company's accounts. As of 26 December 2026, steps 1, 2, 4 and 7 are done, and SPF and DMARC are updated. The site is live at https://sampurnapathshala.com and hidden from search engines by `HIDE_FROM_SEARCH=true`. Every push to `main` redeploys the site.

## 1. Create the app on a temporary address (Owner approves)

1. hPanel > **Websites > Add website > I have a site > GitHub**. Allow access to the `Sampurnapathshala` repository only.
2. Choose branch `main`, framework Next.js, Node.js 22 or 24.
3. Install `npm ci`, build `npm run build`, start `npm start`.
4. Keep the temporary address Hostinger offers. Do not connect the domain yet.

## 2. Create the database (Owner)

1. In the new site: **Databases > Hostinger MySQL > Create**. Keep the password in a password manager.
2. Press **Add to app**. It sets `DATABASE_URL`.
3. The address must begin `mysql://` and use `127.0.0.1:3306`. `localhost` is refused.

## 3. Enter the other settings (Owner)

Use [ENVIRONMENT_VARIABLES.md](ENVIRONMENT_VARIABLES.md). For now, `NEXT_PUBLIC_SITE_URL` is the temporary address and `AUTO_MIGRATE` is `true`.

For email, sign in to the company Google account, turn on 2-Step Verification, create an app password for the website, and enter it as `SMTP_PASSWORD`.

## 4. Deploy and test

1. Redeploy, then open `/api/health`. It should say `{"status":"ok"}`. The first start creates the tables and starting content.
2. Open `/admin`, sign in as the first owner and set a new password. Then delete `ADMIN_INITIAL_PASSWORD`.
3. Send one enquiry, one consultation and one newsletter sign-up. Check the dashboard and every email, then erase them.
4. Test on an iPhone and an Android phone.
5. Watch **Resources usage** in hPanel for a day.

## 5. Backups (two independent copies)

- **Hostinger** already makes daily backups of files and databases.
- **Our own:** `npm run backup` writes a dated, compressed copy and removes copies older than 14 days. Set `BACKUP_DIR` to a folder outside `public_html`. If hPanel offers **Cron Jobs**, run it every night. If not, run it over SSH each week.
- Download one copy a month to private company storage. It contains student details.
- Practise a restore into a separate, empty database: `gzip -dc FILE.sql.gz | mysql -h 127.0.0.1 -u USER -p DATABASE`

## 6. Email records at GoDaddy (Owner approves)

GoDaddy is the DNS host (`ns01` and `ns02.domaincontrol.com`). Records in Hostinger's DNS page have no effect. **Never change MX or the nameservers.**

| Action | Type | Host | Value |
|---|---|---|---|
| Add | TXT | @ | `v=spf1 include:_spf.google.com ~all` (one SPF record only) |
| Edit | TXT | _dmarc | `v=DMARC1; p=none; rua=mailto:info@sampurnapathshala.com` |
| Add | TXT | google._domainkey | The key from Google Admin > Apps > Google Workspace > Gmail > Authenticate email |

Press **Start authentication** in Google Admin after the DKIM record is live. After about two weeks of clean reports, return DMARC to `p=quarantine`.

## 7. Connect the domain (Owner approves)

1. Compare GoDaddy's full record list with the snapshot taken on 25 December 2026.
2. Add `sampurnapathshala.com` to the site in hPanel and note the IP address it shows. If hPanel offers to change nameservers, choose the DNS record method instead.
3. At GoDaddy, remove any domain forwarding, then replace both root `A` records (`3.33.130.190`, `15.197.148.33`) with that one IP address, TTL 600. Leave the `www` CNAME as it is.
4. In hPanel, install the free SSL certificate for the root and `www`, then turn on **Force HTTPS**.
5. Set `NEXT_PUBLIC_SITE_URL=https://sampurnapathshala.com` and redeploy. The website itself sends `www` to the root address.

## 8. Check the live site

- The root opens over HTTPS. `http://` and `www.` both redirect to it.
- Company email works in both directions. In Gmail, **Show original** says PASS for SPF, DKIM and DMARC.
- `/sitemap.xml` and `/robots.txt` show the real domain. `/admin` asks for sign-in.
- Run [PageSpeed Insights](https://pagespeed.web.dev), then add the site to Google Search Console.

## 9. Care

- Point a free uptime monitor at `/api/health`.
- If email waits because the app was asleep, schedule `/api/cron/outbox` every 10 minutes with the header `Authorization: Bearer <CRON_SECRET>`.
- Look at **Email and logs** in the dashboard each week.
- Recheck visa rules, fees and deadlines before each intake.

## Going back

In hPanel, redeploy the previous commit. For the domain, restore the two old `A` records. Take a backup before any update that contains a new file in `drizzle/`.

## Before announcing it

Finish the "Needed before launch" list in [CONTENT_REQUIREMENTS.md](CONTENT_REQUIREMENTS.md).

Hostinger's own guides: [deploying Node.js](https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/), [connecting MySQL](https://www.hostinger.com/support/connecting-a-hostinger-mysql-database-to-a-node-js-application/), [pointing a domain](https://www.hostinger.com/support/1863967-how-to-point-a-domain-to-hostinger/).

## Why the build uses Webpack

`npm run build` runs `next build --webpack`. Hostinger's servers have glibc 2.28, and Next.js's native compiler needs a newer version, so Next.js falls back to its WebAssembly compiler there. Turbopack cannot run on that fallback. Keep the `--webpack` flag, or the build on Hostinger fails.

## Updates while people are using the site

Every push to `main` restarts the live site after about 2 minutes, and a request in that moment can fail. Push non-urgent changes before 10 AM or after 8 PM India time.

A page left open during an update asks for form handlers that the new version names differently. `src/components/ui/page-error.tsx` then says that the website was updated and reloads the page. A fixed `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` does not prevent this here: the names also depend on the build folder, and they changed between two live builds that both had a fixed key in the config (checked 26 December 2026).

Keep the export of `next.config.ts` a plain object. Hostinger wraps it, and when it was a function on 26 December 2026, the live site lost its redirects, security headers and start-up files for about 30 minutes. After each deployment, `/review` should redirect to Google and **Email and logs** should show no new `startup` error.
