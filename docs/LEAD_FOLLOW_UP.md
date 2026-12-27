# Lead follow-up

How the dashboard makes sure that no student is forgotten, and how results are measured.

## Each day

1. Open **Enquiries** and tick **Due now**. Late ones come first.
2. Call or message the student, then press one button under **Log a contact**. It adds a note and sets the next date.
3. Add everyone who called, sent a WhatsApp message or visited with **Add a lead**.
4. Have a list, such as the lead export from Meta? Use **Enquiries > Upload a CSV**.

## Upload a CSV

- The first row needs a name column and a phone or WhatsApp column. Email, city, country, course and start month are read when they are there. The rules are in `src/lib/admin/lead-file.ts`.
- Choose the source and the counsellor. The counsellor gets one email with the list, if the box is ticked.
- Everyone is due the same day. A number that is already saved is skipped, and rows with a problem are listed while the rest are added.
- Leads count from the day of the upload. The day they first asked is kept in the message.
- At most 500 leads and 2 MB a file. Never upload a bought list.

## Stages

| Stage | Meaning | Next follow-up if no date is chosen |
|---|---|---|
| New lead | Nobody has tried to reach them | Same day, or the next day after 6 pm |
| Contact attempted | Called or messaged, no conversation yet | 1 day |
| Contacted | We have spoken | 2 days |
| Qualified | Marks, budget, intake and intent fit a real plan | 2 days |
| Counselling scheduled | A date is booked | The day of the session |
| Counselling completed | The session took place | 2 days |
| Application initiated | Documents are being collected | 5 days |
| Application submitted | Sent to a university | 14 days |
| Offer received | An offer has arrived | 3 days |
| Visa process | The visa file is being prepared or decided | 7 days |
| Enrolled at university | Finished | None |
| Lost / Not interested | Closed, with a reason | None |

**Signed up for our services on** is separate from the stage. It is the day the student formally agreed, and it is what counts towards the target of 100.

**Travelled on** is the day they left to study abroad. It comes months later and is counted separately, towards the goal of 120 by December 2027.

## Start month

The list shows when each student wants to start, and can be filtered by it. Change it under **Progress** when a student's plan changes. The Performance page counts leads, sign-ups and departures for each start month.

UK starts in May have the least time, so the dashboard marks them:

| Mark | When | What to do |
|---|---|---|
| Call today | A new UK May lead, until 20 February | Call the same day. A complete application should go out by 28 February. |
| Offer September | A UK May lead after 20 February, with no application started | Suggest September. A WhatsApp message is ready on the student's page. |

Only some UK universities start in May. These are our planning dates, so check the course's own page.

Rules are in `src/lib/pipeline.ts`. Moving a lead back clears later milestone dates, so a wrong click does not stay in the reports.

## Source of each lead

The server reads campaign tags first, then the site the visitor came from. Staff can correct it. Tag every link we publish:

| Where | Add to the link |
|---|---|
| Instagram profile or post | `?utm_source=instagram&utm_medium=social` |
| Facebook | `?utm_source=facebook&utm_medium=social` |
| LinkedIn | `?utm_source=linkedin&utm_medium=social` |
| Google Business Profile | `?utm_source=google&utm_medium=organic&utm_campaign=gbp` |
| Meta ads | `?utm_source=facebook&utm_medium=paid_social&utm_campaign=NAME` |
| Google Ads | `?utm_source=google&utm_medium=cpc&utm_campaign=NAME` |
| WhatsApp broadcast | `?utm_source=whatsapp&utm_medium=message&utm_campaign=NAME` |
| Newsletter | `?utm_source=newsletter&utm_medium=email&utm_campaign=NAME` |

## Automatic email

Settings > **Automatic email**. Nothing is queued until company email is connected, and only between 10 am and 6 pm.

| Email | Who | When | At first |
|---|---|---|---|
| Morning reminder | Our team | 10 am, if anyone is due | On |
| Two follow-ups | Students we have not reached, who finished the form | Days 2 and 5 | Off |
| Four guidance emails | Students who ticked the box for updates | Days 7, 14, 21 and 28 | Off |

- Texts are in `src/content/follow-up.ts`, with the ready WhatsApp messages.
- An email goes out within two days of its date or not at all, so switching this on never writes to old leads.
- Follow-ups stop once the lead is marked as contacted. Guidance stops at sign-up, when the lead is closed, or when the student unsubscribes.
- Leads added by staff get no automatic email.
- Someone who left the consultation form half-way gets none, because the privacy policy promises one contact only.

## Performance page

Owners and admins only. The plan for each month is under Settings > **Student target**. Advertising spend, followers and search figures are typed in once a month. Sums are in `src/lib/performance.ts`.
