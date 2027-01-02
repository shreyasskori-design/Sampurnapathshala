# Staff app

The dashboard at `/admin` can be installed on a phone as an app called **Sampurna Staff**. It is the same dashboard, with the same sign-in and the same permissions. It is not in any app store.

- **Set up:** Menu, then "Phone app and alerts" (`/admin/phone`). Each person does this on their own phone.
- **Alerts:** a new enquiry at once, an unfinished form after about 20 minutes, and each person's follow-ups once a day after 10 am India time.
- **Privacy:** an alert shows a first name, country and type of enquiry. Nothing else, because it can appear on a locked screen.
- **Stopping alerts:** signing out, a new password, or blocking the account in Team. Alerts go only to active accounts that may see enquiries.

## How it works

| Part | Where |
|---|---|
| App name, icon and shortcuts | `public/staff/manifest.webmanifest`, linked from `src/app/admin/layout.tsx` |
| Showing an alert | `public/staff-sw.js`. It stores no pages or student details |
| Sending | `src/lib/push.ts`, called by the enquiry form and by the five-minute timer in `src/lib/startup.ts` |
| Devices, and what was already announced | Tables `push_devices` and `push_alerts` |
| Keys for the alert services | Made by the site on first use and kept in `settings` under `push-keys`. Replacing them means everyone must turn alerts on again |

The website's own manifest is the file `public/manifest.webmanifest`. Do not turn it back into `src/app/manifest.ts`: Next.js would then use it for the staff app too.

Alerts are sent by Google's and Apple's own services, which are free. On an iPhone they work only after the app has been added to the home screen.
