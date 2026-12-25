import type { articles as table } from "../../db/schema";

type Row = typeof table.$inferInsert;
const a = (slug: string, title: string, category: string, excerpt: string, body: string, sources: Row["sources"] = []): Row =>
  ({ slug, title, category, excerpt, body: body.trim(), sources, published: true, publishedAt: new Date("2026-12-25T09:00:00+05:30"), author: "Sampurna Pathshala" });

export const articles: Row[] = [
  a("how-to-choose-a-study-destination", "How to choose a country before you choose a university", "Study abroad guides",
    "Five questions that narrow the map faster than any ranking, and a simple way to compare your answers.", `
Most students begin with a university name. It usually works better to begin with the country, because the country decides your costs, your visa and what you may do after you graduate.

## 1. What can your family spend in total?

Add tuition, living costs, insurance, flights and visa fees for the **whole** course, not only the first year. A one-year master's with a high fee can cost less in total than a two-year programme with a low one.

## 2. How long do you want to study?

Course length changes from country to country. A taught master's is often one year in the United Kingdom and Ireland, and closer to two in Germany, Canada, Australia or the United States. A shorter course saves money. A longer one leaves more time for internships.

## 3. Will your profile be read well there?

Some systems look closely at final marks. Others weigh essays, activities and references. If you have a gap, a backlog or a change of subject, ask which countries are open to explaining it.

## 4. What happens after graduation?

Post-study work rules differ, and they change. Read the current official page for each country and note the date you read it. Treat post-study work as a possibility to plan for, not as a promise.

## 5. Could you live there happily?

Climate, language, food, distance from home and the size of the city all affect how well you study. Speak to a current student if you can.

## Put it in one table

Write your two or three countries across the top and these five questions down the side. Give each answer a score from one to five. If two countries tie, choose the one whose *worst* score is higher.

> A good shortlist is one you could explain to your parents in five minutes.
`),
  a("documents-for-university-applications", "The document checklist for a university application", "University applications",
    "What universities usually ask for, what takes longest, and the small errors that hold an application up.", `
Every university has its own list. These are the documents that appear on almost all of them, in the order you should start.

## Start these first

- **Passport.** Check that it is valid well beyond your course start date.
- **Transcripts.** Some Indian universities take weeks to issue them. Ask now.
- **References.** Give your teachers or managers at least a month, along with your CV and the course details.

## Then prepare these

- Class 10 and Class 12 marksheets
- Degree certificate, or a provisional certificate
- English test score, if required
- Statement of purpose, written by you
- CV of one or two pages
- Experience letters, if you have worked
- Portfolio for design, architecture and some media courses

## Errors that cause delays

1. A name spelled differently on the passport and the marksheets.
2. Scans that cut off a stamp or a signature.
3. A statement written for one university and sent to another.
4. An English score that will expire before the course begins.

## One rule with no exceptions

Send only genuine documents. A false document can lead to a refusal, a ban or a cancelled degree, even years later. If something in your record worries you, explain it. Universities read honest explanations every day.
`),
  a("ielts-pte-toefl-which-test", "IELTS, PTE or TOEFL: how to pick your English test", "IELTS and PTE",
    "All three can open the same doors. The right one depends on how you speak, type and handle pressure.", `
Universities generally care about your score, not which test you chose, as long as they accept it. Check two things first: that each university on your list accepts the test, and that the **visa route** does too. The two are not always the same.

## How they feel different

| | IELTS Academic | PTE Academic | TOEFL iBT |
|---|---|---|---|
| Speaking | Face to face with an examiner | Into a microphone | Into a microphone |
| Scored by | Trained examiners for speaking and writing | Largely by computer | A mix of human and automated scoring |
| May suit you if | You are at ease in conversation | You type fast and like short tasks | You are used to lectures and academic reading |

## A sensible way to decide

1. Take one free official practice test for two of the three.
2. Compare which felt closer to your natural English.
3. Check acceptance on each university's own page.
4. Book a date that leaves time for one more attempt before your deadline.

## Preparation that works

Read one long article a day and summarise it aloud in a minute. Record yourself. Practise full tests under time rather than single questions. Most people lose marks to timing before they lose them to grammar.

Test formats and acceptance change. Always confirm on the test provider's official website before you pay.
`),
  a("statement-of-purpose-guide", "Writing a statement of purpose that sounds like you", "University applications",
    "A structure you can use, the lines admissions teams have read a thousand times, and how to get honest feedback.", `
A statement of purpose answers one question: *why does this next step make sense for this person?* It is not a biography, and it is not a list of achievements already in your CV.

## A structure that holds up

1. **The problem that interests you.** Be specific. One real moment is better than a general love of the subject.
2. **What you have done about it.** Projects, reading, work. Say what you learned, including what went wrong.
3. **Why this course.** Name modules, a laboratory or a placement, and connect each to what you still need to learn.
4. **What comes after.** A direction is enough. Nobody expects a fixed ten-year plan.

## Lines to leave out

- "Since childhood I have been passionate about..."
- A famous quotation as the first sentence
- Praise for the university's ranking or its beautiful campus

## Getting feedback

Ask one person who knows the subject and one who knows you. The first checks the content. The second checks that it still sounds like you. We give feedback on drafts too, but the words must be yours. Many universities check for text that was bought or generated.
`),
  a("planning-your-study-abroad-budget", "Planning a study abroad budget your family can trust", "Study abroad guides",
    "Tuition is the number everyone compares. These are the ones that surprise people.", `
A realistic budget protects your studies. It also makes loan and visa paperwork easier, because the figures already agree with each other.

## Before you leave

- Application fees and test fees
- Tuition deposit
- Visa fee and any health charge
- Medical tests, where required
- Flight and extra baggage
- Deposit and first month's rent

## Every month

- Rent and energy
- Food
- Local travel
- Phone and internet
- Books and printing
- A little for being a person, not only a student

## Three habits that help

**Use the official living-cost figure as a floor.** Governments publish the amount they expect students to show. Big cities often cost more.

**Budget in the local currency, then add a margin.** The rupee moves. A cushion of around ten per cent means a bad week does not become a crisis.

**Do not count on part-time wages.** Work hours are limited by your visa, and jobs take time to find. Treat any earnings as extra.

If the total does not work, change the plan rather than hiding the gap. A different city, a shorter course or a later intake can alter the picture completely.
`),
];
