/**
 * Pages for students anywhere in India who already have a country in mind.
 * Each one holds only what the country page does not: the steps to take from India, their order, and what to keep ready.
 * Read every source again before changing `checkedOn`.
 */
type Link = { label: string; url: string };
export type HelpPage = {
  path: string; country: string; name: string; title: string; description: string; lead: string;
  photo: string; checkedOn: string;
  /** The text of the link from the country page. */
  link: string;
  facts: { label: string; value: string }[];
  first: { title: string; paragraphs: string[] };
  /** A start date worth acting on now. Remove it once its last application date has passed. */
  nextStart?: { title: string; paragraphs: string[]; rows: { university: string; apply: string; conditions?: string; start: string; courses?: string }[] };
  steps: { title: string; text: string }[];
  fromIndia: { title: string; text: string }[];
  bring: string[];
  faqs: { q: string; a: string }[];
  guides: { label: string; href: string }[];
  sources: Link[];
};

export const helpPages: HelpPage[] = [
  {
    path: "/study-in-germany-consultants", country: "germany", name: "Germany",
    title: "Study in Germany consultants for Indian students",
    description: "Germany from India, step by step: APS certificate, dMAT, blocked account, public or private universities, visa. Free guidance online or in Bengaluru.",
    lead: "With Germany, the order of steps matters as much as your marks. Wherever you live in India, we work out with you what to do first, online or at our Bengaluru office.",
    photo: "/images/germany.jpg", checkedOn: "2026-12-26",
    link: "Applying from India? See what to do first",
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
        "Every BTech and BEng is on the list, whatever the branch. So are commerce, economics, business, and hotel or tourism management degrees. Applicants who passed both JEE Main and JEE Advanced are exempt.",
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
    fromIndia: [
      { title: "dMAT", text: "The test cities are Ahmedabad, Bengaluru, Bhopal, Chandigarh, Chennai, Kolkata, Mananthavady, Mumbai, New Delhi and Pune. The final list appears when you register. Seats are first come, first served." },
      { title: "APS", text: "You can apply from any city, because APS India takes papers by post or courier only." },
      { title: "Visa", text: "Choose the German mission responsible for the state you live in. VFS Global offers optional paid help with the portal. The German missions say you do not need an agent to apply." },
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
      { label: "APS certificate: documents, fee and time needed", href: "/blog/aps-certificate-germany-indian-students" },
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
    path: "/study-in-uk-consultants", country: "united-kingdom", name: "the UK",
    title: "Study in UK consultants for Indian students",
    description: "The UK from India: May and September 2027 starts, UCAS and master's applications, costs, proof of English. Free guidance online or in Bengaluru.",
    lead: "The UK is quick to apply to and easy to misjudge on cost. We go through the money, the dates and the entry rules with your family before you choose a course, online from anywhere in India or at our Bengaluru office.",
    photo: "/images/united-kingdom.jpg", checkedOn: "2026-12-26",
    link: "Applying from India? See the dates, costs and steps",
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
        "Most UK courses start in September. Some universities also take students in May, usually for a smaller choice of courses. These five show May 2027 dates on their own websites, and we read them on 31 December 2026.",
        "Try to send a complete application by 28 February. That is our own advice, not a university deadline. It leaves time for the offer, the deposit and your papers. A course can close early if it fills up. If May is too tight, we plan for September instead.",
      ],
      rows: [
        { university: "Cardiff Metropolitan University", apply: "15 March 2027", conditions: "22 March 2027", start: "Starts 17 May 2027", courses: "Courses include the MBA and the MSc in Advanced Computer Science. Both ask for a 2:2 degree or equivalent, or a suitable professional qualification, and IELTS 6.0. The MBA also accepts five years of management experience." },
        { university: "Coventry University", apply: "5 April 2027", conditions: "8 April 2027", start: "Enrol by 1 June 2027", courses: "Many master's courses. The MSc in Advanced Software Engineering, for example, costs £19,500 and asks for a 2:2 degree in computing and IELTS 6.5." },
        { university: "Ulster University, London and Birmingham", apply: "15 March 2027", start: "Starts 17 May (bachelor's) or 24 May 2027 (master's)" },
        { university: "University of Roehampton, London", apply: "Not published, so ask first", start: "Induction from 10 May 2027", courses: "Master's courses in business. Business Analytics costs £18,980 for the first year." },
        { university: "Teesside University", apply: "Not published, so ask first", start: "Master's courses start 17 May 2027", courses: "Check that your course is open in May. Applied Artificial Intelligence is one that lists it, and asks for a 2:2 degree and IELTS 6.0." },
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
    fromIndia: [
      { title: "TB test clinics", text: "The UK government lists approved clinics in many cities, including Ahmedabad, Bengaluru, Chandigarh, Chennai, Hyderabad, Kochi, Kolkata, Ludhiana, Mumbai, New Delhi and Pune. Book only with a clinic on the official list." },
      { title: "Your UCAS reference", text: "You need a reference from a teacher before you can submit. Ask early, because colleges close for holidays." },
      { title: "Missed 13 January?", text: "Many universities take international students later in the year. UCAS sends applications on until 30 June, then Clearing begins." },
    ],
    bring: ["Class 10 and 12 marksheets", "Degree marksheets, if you have them", "Any IELTS, PTE or TOEFL score", "A CV, if you have worked", "Your passport", "A rough yearly budget, including any loan"],
    faqs: [
      { q: "Can I go to the UK without IELTS?", a: "Sometimes. A university may accept another test, or assess your English itself at the required level. The rule depends on the university and the course, so we check it for each one." },
      { q: "Which UK universities start in May 2027?", a: "Cardiff Metropolitan, Coventry, Ulster (London and Birmingham), Roehampton and Teesside all show May 2027 dates on their websites. Others may offer it for some courses. We check the course page and its dates before we suggest one." },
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
      { label: "Graduate visa: now 18 months, with costs and rules", href: "/blog/uk-graduate-visa-2-years-or-18-months" },
      { label: "Study in the UK: fees, visa and work rules", href: "/destinations/united-kingdom" },
      { label: "Universities in the UK", href: "/destinations/united-kingdom/universities" },
      { label: "IELTS, PTE or TOEFL: which test", href: "/blog/ielts-pte-toefl-which-test" },
    ],
    sources: [
      { label: "UCAS: dates and deadlines for 2027 entry", url: "https://www.ucas.com/applying/applying-to-university/dates-and-deadlines-for-uni-applications" },
      { label: "Cardiff Metropolitan University: dates for international applicants", url: "https://www.cardiffmet.ac.uk/international-students/important-dates/" },
      { label: "Coventry University: apply as an international student", url: "https://www.coventry.ac.uk/international-students-hub/apply/" },
      { label: "Ulster University London and Birmingham: important dates", url: "https://qa.ulster.ac.uk/apply/important-dates/" },
      { label: "University of Roehampton: term dates", url: "https://www.roehampton.ac.uk/current-students/term-dates/" },
      { label: "Teesside University: semester dates", url: "https://www.tees.ac.uk/sections/stud/semesterdates.cfm" },
      { label: "Cardiff Metropolitan University: MBA", url: "https://www.cardiffmet.ac.uk/courses/postgraduate/mba---master-of-business-administration/" },
      { label: "Cardiff Metropolitan University: MSc Advanced Computer Science", url: "https://www.cardiffmet.ac.uk/courses/postgraduate/msc-advanced-computer-science/" },
      { label: "Coventry University: MSc Advanced Software Engineering", url: "https://www.coventry.ac.uk/course-structure/pg/ees/advanced-software-engineering-msc/" },
      { label: "University of Roehampton: MSc Business Analytics", url: "https://www.roehampton.ac.uk/study/postgraduate-taught-courses/business-analytics/" },
      { label: "Teesside University: MSc Applied Artificial Intelligence", url: "https://www.tees.ac.uk/postgraduate_courses/computing_&_cyber_security/msc_applied_artificial_intelligence.cfm" },
      { label: "GOV.UK: Student visa", url: "https://www.gov.uk/student-visa" },
      { label: "GOV.UK: money you need", url: "https://www.gov.uk/student-visa/money" },
      { label: "GOV.UK: knowledge of English", url: "https://www.gov.uk/student-visa/knowledge-of-english" },
      { label: "GOV.UK: healthcare surcharge", url: "https://www.gov.uk/healthcare-immigration-application/how-much-pay" },
      { label: "GOV.UK: tuberculosis testing in India", url: "https://www.gov.uk/government/publications/india-tuberculosis-test-clinics-for-a-uk-visa/tuberculosis-testing-in-india" },
    ],
  },
  {
    path: "/study-in-australia-consultants", country: "australia", name: "Australia",
    title: "Study in Australia consultants for Indian students",
    description: "July and August 2027 starts in Australia: application dates, course choice, real costs and the steps from India. Free guidance online or in Bengaluru.",
    lead: "Australia has a second main start in July, so you do not have to wait for February. Wherever you live in India, we plan the course, the full cost and the dates with you, online or at our Bengaluru office.",
    photo: "/images/australia.jpg", checkedOn: "2026-12-30",
    link: "Starting in July 2027? See the dates, costs and steps",
    facts: [
      { label: "July and August 2027 starts", value: "Aim to apply by 31 March" },
      { label: "University closing dates we checked", value: "29 to 31 May 2027" },
      { label: "Living costs to show for a year", value: "AUD 29,710" },
    ],
    first: {
      title: "Start with the money you must show",
      paragraphs: [
        "If the Department of Home Affairs asks for proof of funds, a student must show AUD 29,710 for 12 months of living costs, plus tuition and travel. The student visa itself costs from AUD 2,500.",
        "Tuition is the larger part. For 2027, the first year of a master's in IT or data science is AUD 57,540 at Monash and AUD 68,480 at Melbourne. Other universities and subjects cost less or more, so we compare the full course, not one year.",
        "Students may work up to 48 hours a fortnight while the course is in session. Treat that as help with daily costs, not as a way to pay the fees.",
      ],
    },
    nextStart: {
      title: "Starting in July or August 2027",
      paragraphs: [
        "Many universities take new students in the second semester, but not every course is open. We read these dates on the universities' own websites on 30 December 2026. Some courses close earlier.",
        "Try to send a complete application by 31 March. That is our own advice, not a university deadline. It leaves time for the offer, the deposit, your health cover and your papers.",
      ],
      rows: [
        { university: "University of Queensland", apply: "31 May 2027", start: "Semester 2 starts 26 July 2027" },
        { university: "University of Sydney", apply: "29 May 2027", start: "Semester 2 starts 2 August 2027" },
      ],
    },
    steps: [
      { title: "Choose the course first", text: "Check that the course you want takes students in July. Some start only in February or March." },
      { title: "Add up the whole cost", text: "Tuition for every year, living costs, health cover, the visa charge, flights and a rent deposit." },
      { title: "Take an English test at a centre", text: "Home Affairs does not accept tests taken fully at home or online, such as the TOEFL iBT Home Edition. Universities set their own scores, often higher." },
      { title: "Apply and accept the offer", text: "You apply to each university. After you accept and pay the deposit, the university sends a Confirmation of Enrolment." },
      { title: "Arrange health cover", text: "Most students need Overseas Student Health Cover for the whole stay." },
      { title: "Apply for the visa from India", text: "Most applicants must now apply from outside Australia. You answer the Genuine Student questions honestly and in your own words. We help you prepare, but we do not write them for you." },
    ],
    fromIndia: [
      { title: "Fingerprints and photo", text: "Since 26 October 2026, applicants in India may be asked for biometrics. Home Affairs tells you if you need them and how to give them, so wait for its instructions." },
      { title: "Health examination", text: "You may need one. My Health Declarations, the official online service, shows whether you do. Use only a clinic that Home Affairs has approved." },
      { title: "Still in your final year?", text: "You can start planning now. Share the marksheets you have, and we check what each university accepts before your final result." },
    ],
    bring: ["Class 10 and 12 marksheets", "Degree marksheets for every semester so far", "Any IELTS, PTE or TOEFL score", "A CV, if you have worked", "Your passport", "A rough yearly budget, including any loan"],
    faqs: [
      { q: "Can I start in Australia in July 2027?", a: "Yes, on many courses. The University of Queensland starts its second semester on 26 July 2027 and the University of Sydney on 2 August. RMIT starts degree classes on 19 July. Check that your own course is open for that start." },
      { q: "Is August 2027 a separate intake?", a: "Usually not. It is the same second semester, which starts on different dates: 5 July 2027 at Deakin and 2 August at Sydney, for example." },
      { q: "What if I miss the July start?", a: "The next main start is February or March 2028. Applying early for it is often better than rushing a weak application." },
      { q: "Can I stay and work after my degree?", a: "Indian graduates can apply for a Temporary Graduate visa: two years after most bachelor's degrees, three after a master's and four after a PhD. You must usually be 35 or under. It costs from AUD 5,750, and since 28 November 2026 most applicants pay an extra Onshore Application Charge. It is not a job offer." },
      { q: "What do you charge students?", a: "Nothing. Our service is free for students, from the first consultation to your arrival. You pay only outside costs, such as tuition, application and test fees, flights and rent, straight to the organisations that charge them." },
      { q: "Can you guarantee a visa?", a: "No. The Department of Home Affairs decides. We help you prepare a complete and truthful application." },
    ],
    guides: [
      { label: "Australia's July 2027 intake: dates, deadlines and costs", href: "/blog/australia-july-2027-intake-indian-students" },
      { label: "Study in Australia: fees, visa and work rules", href: "/destinations/australia" },
      { label: "Universities in Australia", href: "/destinations/australia/universities" },
      { label: "IELTS, PTE or TOEFL: which test", href: "/blog/ielts-pte-toefl-which-test" },
      { label: "Plan your study abroad budget", href: "/blog/planning-your-study-abroad-budget" },
      { label: "Documents for university applications", href: "/blog/documents-for-university-applications" },
    ],
    sources: [
      { label: "Home Affairs: Student visa (subclass 500)", url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/student-500" },
      { label: "Home Affairs: Temporary Graduate visa (subclass 485)", url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/temporary-graduate-485/post-higher-education-work" },
      { label: "Australian High Commission, New Delhi: biometrics", url: "https://india.highcommission.gov.au/ndli/vm_Biometric_collection_requirements_for_Australia_visa_applicants_in_India.html" },
      { label: "Study Australia: visa application steps", url: "https://www.studyaustralia.gov.au/en/plan-your-move/visa-application-process" },
      { label: "Study Australia: mid-year entry", url: "https://www.studyaustralia.gov.au/en/tools-and-resources/tips-and-advice-for-students/understanding-mid-year-entry" },
      { label: "University of Queensland: Master of Data Science, dates", url: "https://study.uq.edu.au/study-options/programs/master-data-science-5660?year=2027" },
      { label: "University of Sydney: application dates", url: "https://sydney.edu.au/study/applying/application-dates.html" },
      { label: "Deakin University: 2027 trimester dates", url: "https://www.deakin.edu.au/students/enrolment-and-fees/manage-your-course/handbooks/2027-handbook/2027-trimester-dates" },
      { label: "RMIT: intakes for international students", url: "https://www.rmit.edu.au/study-with-us/international-students/intakes-in-australia-for-international-students" },
      { label: "Monash: Master of Data Science, fees", url: "https://www.monash.edu/study/courses/find-a-course/data-science-c6004?international=true" },
      { label: "Melbourne: Master of Information Technology, fees", url: "https://study.unimelb.edu.au/find/courses/graduate/master-of-information-technology/fees/" },
    ],
  },
];
export const helpPage = (country: string) => helpPages.find((p) => p.country === country);
