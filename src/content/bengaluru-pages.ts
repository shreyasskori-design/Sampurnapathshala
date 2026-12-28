/**
 * Pages for students in Bengaluru who already have a country in mind.
 * Each one holds only what the country page does not: the local steps, the order to do them in, and what to bring.
 * Read every source again before changing `checkedOn`.
 */
type Link = { label: string; url: string };
export type BengaluruPage = {
  path: string; country: string; name: string; title: string; description: string; lead: string;
  photo: string; checkedOn: string;
  facts: { label: string; value: string }[];
  first: { title: string; paragraphs: string[] };
  /** A start date worth acting on now. Remove it once its last application date has passed. */
  nextStart?: { title: string; paragraphs: string[]; rows: { university: string; apply: string; conditions: string; start: string }[] };
  steps: { title: string; text: string }[];
  local: { title: string; text: string }[];
  bring: string[];
  faqs: { q: string; a: string }[];
  guides: { label: string; href: string }[];
  sources: Link[];
};

export const bengaluruPages: BengaluruPage[] = [
  {
    path: "/study-in-germany-consultants-bangalore", country: "germany", name: "Germany",
    title: "Study in Germany consultants in Bangalore",
    description: "Germany counselling in North Bangalore: APS certificate, dMAT, blocked account, public or private universities, and the visa steps. Free for students.",
    lead: "With Germany, the order of steps matters as much as your marks. We work out with you what to do first, from our office in North Bengaluru or online.",
    photo: "/images/germany.jpg", checkedOn: "2026-12-26",
    facts: [
      { label: "APS check", value: "INR 18,000, at least two weeks" },
      { label: "Blocked account", value: "EUR 11,904 for the first year" },
      { label: "Visa fee", value: "INR 7,600 for adults" },
      { label: "Next dMAT", value: "16 January and 13 March 2027" },
    ],
    first: {
      title: "Start with one question: do you need the dMAT?",
      paragraphs: [
        "The dMAT is an aptitude test. For some subjects, APS India will not issue its certificate without it, and most Indian students need that certificate for the German student visa. It applies to master's courses that start in the summer semester of 2027 or later.",
        "Every BTech and BEng is on the list, whatever the branch. So are commerce, economics, business, and hotel or tourism management degrees. Applicants who passed both JEE Main and JEE Advanced are exempt. Bengaluru is a test centre.",
        "Registration for the January test closes on 4 January 2027. For the March test it closes on 1 March.",
      ],
    },
    steps: [
      { title: "Check that your degree counts", text: "APS India looks at whether your university is recognised for study in Germany. A three-year diploma after Class 10 is generally not enough for a bachelor's course." },
      { title: "Choose public or private", text: "Public universities charge no tuition in most cases, only a semester contribution. Baden-Wuerttemberg and the Technical University of Munich are exceptions. Private universities charge their own fees, and the visa office may ask for proof that you paid the first year or a large deposit." },
      { title: "Send your papers to APS", text: "Register online, pay, and send colour copies to New Delhi by post or courier. APS says at least two weeks, and longer if your college is slow to confirm your marks. The fee is not refunded." },
      { title: "Prove your language", text: "For the visa, the German missions in India do not accept Duolingo, PTE or the TOEFL home edition. Check this before you book a test." },
      { title: "Apply to universities", text: "Dates and routes differ by university. We put them on one list with your APS and dMAT dates." },
      { title: "Show the money, then apply for the visa", text: "The usual proof is a blocked account with EUR 11,904, which releases EUR 992 a month. The visa application is online first, through the Consular Services Portal. You book the appointment after your papers pass the check there." },
    ],
    local: [
      { title: "dMAT", text: "Bengaluru is one of the test cities. Seats are first come, first served." },
      { title: "APS", text: "There is no counter in Bengaluru. APS India takes papers by post or courier only." },
      { title: "Visa", text: "Choose the German mission responsible for the state you live in. VFS offers optional paid help with the portal at its Bangalore centre. The German missions say you do not need an agent to apply." },
    ],
    bring: ["Class 10 and 12 marksheets", "Degree marksheets for every semester so far", "JEE Main and JEE Advanced results, if you passed both", "Any German or English certificate", "Your passport", "A rough yearly budget, including any loan"],
    faqs: [
      { q: "Can I study in Germany in English?", a: "Yes, many master's courses are taught in English. There are fewer at bachelor's level. You still need an accepted English certificate for the visa." },
      { q: "Is Germany really free?", a: "Tuition usually is at public universities, with exceptions. Living costs are not. For the visa you normally show EUR 11,904 for the first year, and you also pay for APS, tests, insurance and flights." },
      { q: "Can I apply to APS before I finish my degree?", a: "APS India allows it after two semesters if you scored at least 70 per cent in Class 12. It generally recommends waiting until you finish. An updated certificate later costs extra." },
      { q: "What do you charge students?", a: "Nothing. Our service is free for students, from the first consultation to your arrival. You pay only outside costs, such as tuition, application and test fees, flights and rent, straight to the organisations that charge them." },
      { q: "Can you guarantee admission or a visa?", a: "No. Universities decide admissions and the German mission decides the visa. We help you prepare a complete and truthful application." },
    ],
    guides: [
      { label: "dMAT: who needs it, dates and fees", href: "/blog/dmat-test-germany-masters-indian-students" },
      { label: "Study in Germany: fees, visa and work rules", href: "/destinations/germany" },
      { label: "Universities in Germany", href: "/destinations/germany/universities" },
      { label: "Documents for university applications", href: "/blog/documents-for-university-applications" },
    ],
    sources: [
      { label: "APS India: applying for APS verification", url: "https://aps-india.de/aps-process/" },
      { label: "APS India: frequently asked questions", url: "https://aps-india.de/faqs/" },
      { label: "APS India: dMAT rules and affected fields", url: "https://aps-india.de/dmat/" },
      { label: "German Missions in India: national visa", url: "https://india.diplo.de/in-en/service/2755482-2755482" },
      { label: "German Missions in India: study visa documents", url: "https://india.diplo.de/in-en/service/2756350-2756350" },
      { label: "VFS Global: help with the Consular Services Portal", url: "https://visa.vfsglobal.com/ind/en/deu/consular-services-portal" },
      { label: "Make it in Germany: studying in Germany", url: "https://www.make-it-in-germany.com/en/study-vocational-training/studying-in-germany" },
    ],
  },
  {
    path: "/study-in-uk-consultants-bangalore", country: "united-kingdom", name: "the UK",
    title: "Study in UK consultants in Bangalore",
    description: "UK counselling in North Bangalore: UCAS and master's applications, costs, proof of English, and the May and September 2027 starts. Free for students.",
    lead: "The UK is quick to apply to and easy to misjudge on cost. We go through the money, the dates and the entry rules with your family before you choose a course.",
    photo: "/images/united-kingdom.jpg", checkedOn: "2026-12-26",
    facts: [
      { label: "May 2027 start, some universities", value: "Aim to apply by 28 February" },
      { label: "UCAS date, most bachelor's", value: "13 January 2027, 6 pm UK time" },
      { label: "Money to show, outside London", value: "£1,203 a month, up to 9 months" },
    ],
    first: {
      title: "Start with the full cost, not the tuition fee",
      paragraphs: [
        "A master's usually takes one year, so you pay one year of fees and living costs. That is the UK's real advantage. The visa rules decide how much of it your family must have ready before you travel.",
        "You must show the first year's course fee still owed, plus £1,570 a month in London or £1,203 a month elsewhere, for up to nine months. The money must have been in the account for at least 28 days in a row. You also pay the visa fee of £558 and a healthcare surcharge of £776 for each year.",
        "From 1 January 2027, the Graduate visa for bachelor's and master's graduates lasts 18 months, not two years. Plan any loan without counting on a UK job.",
      ],
    },
    nextStart: {
      title: "Starting in May 2027",
      paragraphs: [
        "Most UK courses start in September. Some universities also take students in May, usually for a smaller choice of courses. These two publish their May dates, and we read them on 26 December 2026.",
        "Try to send a complete application by 28 February. That is our own advice, not a university deadline. It leaves time for the offer, the deposit and your papers. A course can close early if it fills up. If May is too tight, we plan for September instead.",
      ],
      rows: [
        { university: "Cardiff Metropolitan University", apply: "15 March 2027", conditions: "22 March 2027", start: "Starts 17 May 2027" },
        { university: "Coventry University", apply: "5 April 2027", conditions: "8 April 2027", start: "Enrol by 1 June 2027" },
      ],
    },
    steps: [
      { title: "Fix the budget", text: "Add tuition, living costs, the surcharge, flights and a deposit. Then compare London with cheaper cities." },
      { title: "Shortlist by your marks", text: "Each university sets its own entry rules for Indian degrees and Class 12 boards. We check the published rule, not a guess." },
      { title: "Apply the right way", text: "Bachelor's applications go through UCAS, with up to five choices. Most master's applications go straight to the university." },
      { title: "Prove your English", text: "Degree courses need level B2 for the visa, and universities often ask for more. A university may be able to assess your English itself, so ask before you pay for a test." },
      { title: "Take the TB test", text: "Students from India on courses longer than six months need a certificate from an approved clinic." },
      { title: "Apply for the visa", text: "You can apply up to six months before the course starts. Decisions usually take about three weeks from outside the UK." },
    ],
    local: [
      { title: "TB test clinics", text: "The UK government lists three approved clinics in the city: Elim Visa Medical Centre on Cunningham Road, Fortis Hospital on Bannerghatta Road, and SCK Diagnostics in HSR Layout. Book only with a clinic on the official list." },
      { title: "UCAS from Bengaluru", text: "You need a reference from a teacher before you can submit. Ask early, because colleges close for holidays." },
      { title: "Missed 13 January?", text: "Many universities take international students later in the year. UCAS sends applications on until 30 June, then Clearing begins." },
    ],
    bring: ["Class 10 and 12 marksheets", "Degree marksheets, if you have them", "Any IELTS, PTE or TOEFL score", "A CV, if you have worked", "Your passport", "A rough yearly budget, including any loan"],
    faqs: [
      { q: "Can I go to the UK without IELTS?", a: "Sometimes. A university may accept another test, or assess your English itself at the required level. The rule depends on the university and the course, so we check it for each one." },
      { q: "Which UK universities start in May 2027?", a: "Cardiff Metropolitan and Coventry both list a May 2027 start on their websites. Others may offer it for some courses. We check the course page and its dates before we suggest one." },
      { q: "Is it too late for September 2027?", a: "No. The main UCAS date for bachelor's courses is 13 January 2027, and later applications are often possible. Many master's courses are still open in spring, but popular ones fill up." },
      { q: "Can I work while I study?", a: "On a full-time degree course at most universities, up to 20 hours a week in term time. Your visa states your own conditions." },
      { q: "What do you charge students?", a: "Nothing. Our service is free for students, from the first consultation to your arrival. You pay only outside costs, such as tuition, application and test fees, flights and rent, straight to the organisations that charge them." },
      { q: "Can you guarantee a visa?", a: "No. The Home Office decides. We help you prepare a complete and truthful application." },
    ],
    guides: [
      { label: "UK universities with a May 2027 start: dates and deadlines", href: "/blog/uk-universities-may-2027-intake" },
      { label: "What a UK master's costs in rupees", href: "/blog/uk-masters-cost-in-rupees-may-2027" },
      { label: "Documents and proof of funds for the student visa", href: "/blog/uk-student-visa-documents-proof-of-funds-india" },
      { label: "UCAS deadline, 13 January 2027", href: "/blog/ucas-deadline-13-january-2027-indian-students" },
      { label: "Graduate visa: 2 years or 18 months?", href: "/blog/uk-graduate-visa-2-years-or-18-months" },
      { label: "Study in the UK: fees, visa and work rules", href: "/destinations/united-kingdom" },
      { label: "Universities in the UK", href: "/destinations/united-kingdom/universities" },
      { label: "IELTS, PTE or TOEFL: which test", href: "/blog/ielts-pte-toefl-which-test" },
    ],
    sources: [
      { label: "UCAS: dates and deadlines for 2027 entry", url: "https://www.ucas.com/applying/applying-to-university/dates-and-deadlines-for-uni-applications" },
      { label: "Cardiff Metropolitan University: dates for international applicants", url: "https://www.cardiffmet.ac.uk/international-students/important-dates/" },
      { label: "Coventry University: apply as an international student", url: "https://www.coventry.ac.uk/international-students-hub/apply/" },
      { label: "GOV.UK: Student visa", url: "https://www.gov.uk/student-visa" },
      { label: "GOV.UK: money you need", url: "https://www.gov.uk/student-visa/money" },
      { label: "GOV.UK: knowledge of English", url: "https://www.gov.uk/student-visa/knowledge-of-english" },
      { label: "GOV.UK: healthcare surcharge", url: "https://www.gov.uk/healthcare-immigration-application/how-much-pay" },
      { label: "GOV.UK: tuberculosis testing in India", url: "https://www.gov.uk/government/publications/india-tuberculosis-test-clinics-for-a-uk-visa/tuberculosis-testing-in-india" },
    ],
  },
];
export const bengaluruPage = (country: string) => bengaluruPages.find((p) => p.country === country);
