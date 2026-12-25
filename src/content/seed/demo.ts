import type { events, testimonials } from "../../db/schema";

/** Everything here is marked as a demonstration in the database and labelled as such on the page. */
export const demoTestimonials: (typeof testimonials.$inferInsert)[] = [
  { name: "Student name", destination: "United Kingdom", university: "University name", course: "MSc programme",
    quote: "This is sample text. A real student's words about choosing a course and preparing an application will appear here.",
    isDemo: true, published: true, sortOrder: 1 },
  { name: "Student name", destination: "Germany", university: "University name", course: "Master's programme",
    quote: "This is sample text. A real student's account of documents, deadlines and the first week on campus will appear here.",
    isDemo: true, published: true, sortOrder: 2 },
  { name: "Student name", destination: "Australia", university: "University name", course: "Bachelor's programme",
    quote: "This is sample text. A parent or student will describe, with written permission, how the counselling helped them decide.",
    isDemo: true, published: true, sortOrder: 3 },
];

export const demoEvents: (typeof events.$inferInsert)[] = [
  { slug: "sample-webinar", title: "Sample: planning a September intake", kind: "Admission workshop",
    summary: "A sample listing that shows how an event will look. No session has been scheduled.",
    body: "This listing is a demonstration. Real events, with dates, speakers and joining details, are added from the admin panel and take registrations straight away.",
    startsAt: new Date("2027-03-06T11:00:00+05:30"), endsAt: new Date("2027-03-06T12:00:00+05:30"),
    mode: "online", isDemo: true, published: true },
];
