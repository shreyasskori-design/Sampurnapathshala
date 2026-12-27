import type { EnquiryStatus } from "@/lib/site";

/**
 * Every ready-made message to a student, in one place. Emails go out only when switched on in Settings.
 * WhatsApp texts open in WhatsApp for a member of staff to read, change and send.
 * Never promise admission, a visa, a scholarship or a job, and never invent a deadline.
 */
export type Lead = { name: string; reference: string; destination: string; course: string; intake: string };
type Email = { key: string; day: number; subject: string; heading: string; paragraphs: string[]; button: { label: string; path: string } };
const first = (l: Lead) => l.name.split(" ")[0];
const place = (l: Lead) => (l.destination && !/not (decided|sure)/i.test(l.destination) ? l.destination.replace(/^(United|Netherlands)/, "the $1") : "");

/** To students who sent an enquiry and have not been reached. Covered by their consent to be answered. */
export const enquiryEmails = (l: Lead, countryPath: string): Email[] => [
  {
    key: "enquiry-1", day: 2, subject: `Your enquiry ${l.reference}: when can we talk?`, heading: `${first(l)}, we would like to speak with you`,
    paragraphs: [
      `You asked us about studying ${place(l) ? `in ${place(l)}` : "abroad"}, and we have not managed to speak with you yet.`,
      "Reply with a day and a time that suits you, between 10 am and 6 pm. A first conversation takes about 20 minutes and costs nothing. A parent is welcome to join.",
      "Until then, this page answers the questions students ask us most.",
    ],
    button: place(l) && countryPath ? { label: `Read about ${place(l)}`, path: countryPath } : { label: "Compare destinations", path: "/destinations" },
  },
  {
    key: "enquiry-2", day: 5, subject: `Should we keep your enquiry open? (${l.reference})`, heading: "Still thinking about it?",
    paragraphs: [
      `Hello ${first(l)}. Choosing where to study takes time, and there is no need to hurry a decision like this one.`,
      "If you would like to talk, reply with a time or choose one on our website. If your plans have changed, reply with the word CLOSE and we will close your enquiry.",
      "This is the last automatic email about this enquiry.",
    ],
    button: { label: "Choose a time", path: "/consultation" },
  },
];

/** To students who ticked the separate box for updates by email. Each one carries an unsubscribe link. */
export const nurtureEmails = (l: Lead): Email[] => [
  {
    key: "nurture-1", day: 7, subject: "Three questions that narrow down a country", heading: "Start with three questions, not a ranking",
    paragraphs: [
      `Hello ${first(l)}. Most students begin with a list of famous universities. Three questions usually help more.`,
      "What can your family spend in total, including rent and food? Which entry rules do your marks already meet? What do you want to be doing two years after you finish?",
      "Our country pages show costs, entry rules and work rules, each with a link to the official source and the date we checked it.",
    ],
    button: { label: "Compare destinations", path: "/destinations" },
  },
  {
    key: "nurture-2", day: 14, subject: "Documents to collect before you apply", heading: "The papers that take the longest",
    paragraphs: [
      "Applications are often held up by a paper that takes weeks to arrive, not by the form itself.",
      "Start with your passport, marksheets for every year, and official transcripts from your college or university. Then ask two people who taught or managed you for references, and book your English test if your course needs one.",
      "Bring what you have to a counselling session and we will tell you what is missing for your course.",
    ],
    button: { label: "See the full journey", path: "/journey" },
  },
  {
    key: "nurture-3", day: 21, subject: "Scholarships: where to look, and what to ignore", heading: "How to read a scholarship offer",
    paragraphs: [
      "Look first at the university's own page, then at government schemes. Check who can apply, what it pays for and whether it covers one year or the whole course.",
      "Be careful with anyone who asks for a fee to release a scholarship, or who promises you one.",
      "Our list links to the official page for every award.",
    ],
    button: { label: "See scholarships", path: "/scholarships" },
  },
  {
    key: "nurture-4", day: 28, subject: "A plan for your intake", heading: "Work backwards from your intake",
    paragraphs: [
      `Hello ${first(l)}. ${l.intake && !/not (decided|sure)/i.test(l.intake) ? `You told us you are thinking of ${l.intake}.` : "Once you have an intake in mind, the rest of the plan follows from it."}`,
      "University deadlines, loan approval and visa processing each take time, and each depends on the one before. A counsellor can put your dates on one page and show you what comes first.",
      "The first conversation costs nothing.",
    ],
    button: { label: "Book a free consultation", path: "/consultation" },
  },
];

/** Offered on the student's page, chosen by stage. */
export function whatsAppMessages(l: Lead, status: EnquiryStatus, offerSeptember = false): { title: string; text: string }[] {
  const hello = `Hello ${first(l)}, this is Sampurna Pathshala, Bengaluru.`;
  const about = place(l) ? `studying in ${place(l)}` : "studying abroad";
  const all: Record<string, { title: string; text: string }> = {
    welcome: { title: "First reply", text: `${hello} Thank you for your enquiry about ${about} (${l.reference}). When is a good time to call you today or tomorrow, between 10 am and 6 pm?` },
    missed: { title: "After a missed call", text: `${hello} We tried to call you about your enquiry (${l.reference}). Please send us a time that suits you, or call us back on this number.` },
    last: { title: "Last try", text: `${hello} We have not been able to reach you about ${about}. Shall we keep your enquiry open? Reply YES for a call, or NO and we will close it.` },
    september: { title: "Suggest a September start", text: `${hello} You asked about starting in the UK in May. Little time is left to prepare a complete application for May, and more courses start in September. Shall we look at September together? Send us a time that suits you, between 10 am and 6 pm.` },
    book: { title: "Offer a counselling session", text: `${hello} The next step is a free counselling session. Please bring your marksheets, any English test score and a rough budget. Would you like to meet at our office, by video or by phone? A parent is welcome to join.` },
    remind: { title: "Remind about the session", text: `${hello} A reminder of your counselling session: [day and time]. Please keep your marksheets ready. If you need another time, reply here.` },
    summary: { title: "After the session", text: `${hello} Thank you for your time today. As discussed: [two or three options]. Next step: [what, and by when]. Please send any questions here.` },
    documents: { title: "Ask for documents", text: `${hello} To continue your application we still need: [list]. Please email them to info@sampurnapathshala.com. Do not send your Aadhaar number or bank passwords.` },
    submitted: { title: "Application sent", text: `${hello} Your application to [university] was sent on [date]. We will message you when the university replies. The decision is the university's.` },
    offer: { title: "Offer received", text: `${hello} You have a reply from [university]. Please call us before you accept or pay a deposit, so we can go through the conditions and dates together.` },
    visa: { title: "Visa papers", text: `${hello} For your visa file we still need: [list]. The embassy decides on every visa, so each paper must be complete and genuine.` },
    review: { title: "Ask for an honest review", text: `${hello} We hope you are settling in well. If you have a minute, an honest Google review would help other students: [review link]. Please write whatever you think.` },
  };
  const byStage: Record<EnquiryStatus, string[]> = {
    new: ["welcome", "missed"], contact_attempted: ["missed", "last"], contacted: ["book"], qualified: ["book"], counselling_scheduled: ["remind"],
    counselling_completed: ["summary", "documents"], application_initiated: ["documents", "submitted"], application_submitted: ["submitted", "offer"], offer_received: ["offer", "visa"], visa_process: ["visa"], enrolled: ["review"], closed: [],
  };
  return [...(offerSeptember ? ["september"] : []), ...byStage[status]].map((k) => all[k]);
}
