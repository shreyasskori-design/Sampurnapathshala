export const qualifications = ["Class 10", "Class 11 or 12 (studying)", "Class 12 (completed)", "Diploma", "Bachelor's degree (studying)", "Bachelor's degree (completed)", "Master's degree", "Other"];
export const englishTests = ["Not taken yet", "Test booked", "IELTS taken", "PTE taken", "TOEFL taken", "Duolingo taken", "Not sure I need one"];
export const experience = ["None", "Less than 1 year", "1 to 3 years", "3 to 5 years", "More than 5 years"];
export const budgets = ["Up to ₹10 lakh a year", "₹10 to 20 lakh a year", "₹20 to 30 lakh a year", "₹30 to 45 lakh a year", "Above ₹45 lakh a year", "Not decided"];
export const degrees = ["Undergraduate", "Postgraduate", "Doctoral", "Diploma", "Certificate", "Not decided"];

/** The next two years of common intakes, worked out from today's date. */
export function intakes(today = new Date()) {
  const list: string[] = [];
  for (let y = today.getFullYear(); list.length < 6; y++)
    for (const [m, name] of [[0, "January"], [4, "May"], [8, "September"]] as const)
      if (new Date(y, m, 1) > today && list.length < 6) list.push(`${name} ${y}`);
  return [...list, "Not decided"];
}
