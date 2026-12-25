export type Delivery = "direct" | "guided" | "partner";

export const deliveryLabels: Record<Delivery, { label: string; meaning: string }> = {
  direct: { label: "Our team", meaning: "We carry out this work with you, from our own office." },
  guided: { label: "Our team and you", meaning: "We prepare everything. You sign, pay or attend in person where the rules ask for it." },
  partner: { label: "With our partners", meaning: "We arrange this through an established partnership. The bank or housing provider sets its own terms." },
};

type Step = { title: string; text: string; you: string; delivery: Delivery };
export const phases: { name: string; line: string; steps: Step[] }[] = [
  { name: "Discover", line: "Work out what you want, and what is realistic.", steps: [
    { title: "Initial consultation", text: "A free first conversation about your goals, timeline and family budget.", you: "Bring questions. Parents are welcome.", delivery: "direct" },
    { title: "Profile evaluation", text: "We look at your marks, activities, work and any gaps, and say honestly how they will be read.", you: "Share marksheets and a CV.", delivery: "direct" },
    { title: "Academic assessment", text: "We match your subjects and scores with entry requirements and see which tests you need.", you: "Tell us any test scores or dates.", delivery: "direct" },
    { title: "Country selection", text: "Cost, course length, climate, language and work rules compared side by side.", you: "Rank what matters most to you.", delivery: "direct" },
  ] },
  { name: "Choose", line: "Turn a long list into a short, balanced one.", steps: [
    { title: "Course selection", text: "Module lists, placements and career routes, read beyond the course title.", you: "Pick two or three directions.", delivery: "direct" },
    { title: "University shortlisting", text: "A balanced list of ambitious, likely and safe choices with the reasons for each.", you: "Agree the final list.", delivery: "direct" },
  ] },
  { name: "Apply", line: "Send complete, honest applications, on time.", steps: [
    { title: "Application preparation", text: "A calendar of deadlines, and feedback on your statement and CV.", you: "Write in your own words.", delivery: "direct" },
    { title: "Documentation assistance", text: "A checklist of transcripts, references and certificates, checked before anything is sent.", you: "Supply genuine documents.", delivery: "direct" },
    { title: "Application submission", text: "We submit with you through each university's own route and keep track of every one.", you: "Approve each form and pay any application fee.", delivery: "guided" },
    { title: "Offer letter processing", text: "We follow progress, answer requests for more information with you, and handle the acceptance papers.", you: "Tell us when a university writes to you.", delivery: "guided" },
    { title: "Offer evaluation", text: "Conditions, deposits, refund terms and deadlines compared before you accept.", you: "Choose the offer.", delivery: "direct" },
  ] },
  { name: "Fund and visa", line: "Plan the money, then prepare the file.", steps: [
    { title: "Financial planning", text: "A full first-year budget with tuition, living costs, insurance, travel and exchange rates.", you: "Share what your family can commit.", delivery: "direct" },
    { title: "Scholarship assistance", text: "Awards you can genuinely apply for, with their official links and deadlines.", you: "Apply early.", delivery: "guided" },
    { title: "Education loans", text: "Secured and unsecured loans through our partnerships with national banks, with the file prepared by us.", you: "Choose a loan and sign with the bank.", delivery: "partner" },
    { title: "Visa documentation", text: "A document checklist built from the official government guidance for your country.", you: "Provide accurate papers.", delivery: "guided" },
    { title: "Visa application and interview", text: "Forms, appointments and practice interviews. The decision belongs to the government.", you: "Submit and attend in person where required.", delivery: "guided" },
  ] },
  { name: "Go", line: "Leave prepared. Arrive with a plan.", steps: [
    { title: "Pre-departure orientation", text: "Packing, money, health cover, phone and what to carry in your hand baggage.", you: "Join with your family.", delivery: "direct" },
    { title: "Accommodation arrangements", text: "University halls and private rooms compared, then arranged through our partnerships before you fly.", you: "Choose a room and sign the contract.", delivery: "partner" },
    { title: "Flights and travel", text: "Flight booking planned around enrolment and visa dates, with baggage, transit rules and arrival documents checked.", you: "Approve the itinerary and pay the fare.", delivery: "direct" },
    { title: "Arrival and settling in", text: "Support in your first week with registration, bank, transport and anything unexpected.", you: "Message us once you land.", delivery: "guided" },
  ] },
];
export const totalSteps = phases.reduce((n, p) => n + p.steps.length, 0);
