# Daily blog guide

Shreyas asked on 26 December 2026 for two posts a day, written from current research and published without waiting for a review. This is the routine and the standard.

## Routine

1. `git pull`. Count the files in `src/content/blog` whose `published` date is today in India. If there are already two, stop.
2. Read the titles there and in `src/content/seed/articles.ts`. Do not repeat a topic. Update the old post instead if its facts changed.
3. Research. Search recent news on study abroad for Indian students: visas, deadlines, fees, scholarships, tests, loans, post-study work. Look at which questions the top results leave unanswered.
4. Pick two topics, starting from the list in `MARKETING_PLAN.md`:
   - **One timely:** a rule change, deadline or announcement from the last few weeks.
   - **One lasting:** a question students search for all year, such as cost, eligibility, documents or a comparison. Write for students in every state, and give examples from several cities.
5. Open the official page for every rule, date and fee. News and consultancy blogs are leads, never the source.
6. Write one Markdown file per post, named after the main search phrase. Copy the top section of an existing post.
7. Run `npx vitest run`, `npx tsc --noEmit` and `npx eslint .`. Commit and push to `main`. The site redeploys and publishes the posts by itself in a few minutes.

A post can be pushed the evening before. With `published` set to the next morning, for example `2026-12-27T06:30:00+05:30`, it stays hidden until then and appears within about 10 minutes, without a restart.

## Standard

- Answer the question in the first few lines. Then give details, a table where it helps, and what to do next.
- 600 to 1,200 words, plain English, short paragraphs. Write for a student and their parents.
- Title up to 75 characters with the words people search for. Excerpt 80 to 190 characters.
- At least one link to our own pages, and sources from governments, universities or test bodies.
- Use `image` only for a picture in `public/images`, with its credit from `src/content/photos.ts`.
- Use our own words. Never copy or closely rewrite another site.
- Never invent statistics, student stories, partnerships, rankings, success rates or guarantees. Do not call any university a partner.
- Say when a fact was checked, and when a rule is unclear. End visa posts with a note that this is general information.
- If there is no second topic worth a student's time, improve an older post that day. Google ranks down sites that mass-produce thin pages, so a weak post costs traffic.

## Upkeep

- Remove or correct posts when a deadline passes or a rule changes. Editing the file updates the live post. This overwrites changes made to that post in the dashboard.
- Check Search Console monthly which searches bring visitors and choose topics from that.
- Read the live official page as well as its PDFs, and look for its "last updated" date. PDFs are often older: the dMAT list from June 2026 had been replaced by the web page.
