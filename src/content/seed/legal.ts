/**
 * DRAFTS. Written from the Digital Personal Data Protection Act, 2023 and the Digital Personal Data
 * Protection Rules, 2025 as a starting point for a qualified Indian lawyer. Not legal advice.
 * Text in [square brackets] needs a decision from the company or its lawyer.
 */
type LegalPage = { slug: string; title: string; intro: string; body: string };
const company = "SAMPURNA PATHSHALA PRIVATE LIMITED";

/** Wording changed on 26 December 2026, when Shreyas confirmed that students pay nothing. Setup swaps the old sentence on live sites. */
export const feeTerms = {
  old: "The first consultation is free. If a later service has a fee, we will tell you the amount, what it covers, applicable taxes and the refund terms in writing before you agree. Payments to universities, governments and other providers are separate from any fee of ours.",
  new: "Our service is free of charge for students. Payments to universities, test centres, governments and other providers are separate, and you make them to those organisations.",
};
export const refundTerms = {
  old: "The first consultation is free, so there is nothing to refund.",
  new: "Our service is free of charge for students, so there is nothing to refund.",
};

export const legalPages: LegalPage[] = [
  { slug: "privacy-policy", title: "Privacy Policy", intro: "What we collect, why, who sees it, how long we keep it and how you stay in control.", body: `
${company} ("we", "us") runs this website and provides overseas education guidance from Bengaluru, India. We decide why and how your personal data is used, which makes us the Data Fiduciary under the Digital Personal Data Protection Act, 2023 ("the Act"). You are the Data Principal.

## What we collect

| Where | Information | Why |
|---|---|---|
| Enquiry, callback and consultation forms | Name, mobile and WhatsApp numbers, email, city, qualification, marks, study preferences, English test status, work experience, budget, preferred date, your message | To answer you, assess your profile and arrange counselling |
| Newsletter form | Name, email, country of interest | To send the updates you asked for |
| Event registration | Name, email, mobile, city | To reserve your place and send joining details |
| Counselling, if you become a student with us | Documents such as marksheets, passport copies, financial papers and statements | To help with applications and visa preparation |
| Every visit | Page address and a daily total of views, without any identifier. Your network address is turned into a coded value for a short time to limit abuse of forms | To see which pages are useful and to protect the site |

The consultation form saves your contact details when you finish its first step, after you have ticked the consent box. If you stop there, we may contact you once about your enquiry.

Please do not send Aadhaar numbers, bank passwords, card details or health records through the website.

## Our legal ground

We rely on your consent, which you give by ticking a box that is never ticked in advance. Where the Act allows it, we may also use data you gave us voluntarily for the purpose you gave it, or to meet a legal duty.

## Who receives it

We share only what is needed, with:

- universities, application portals and visa service providers, when you ask us to help you apply
- banks, accommodation providers, airlines and travel services, when you ask us to arrange a loan, a room or a journey
- service providers who run our hosting, database and email under contract: Hostinger (website, database and backups) and Google Workspace (email)
- authorities, where the law requires it

We do not sell personal data.

## Transfers outside India

Applying to a university abroad means sending your information to that country. Some service providers may also store data outside India. We follow any restriction the Central Government places on such transfers.

## Google and other services

Google Maps loads only when you press "Show the map". Google Analytics, if we use it, loads only after you agree. Videos come from YouTube's privacy-enhanced player. Links to WhatsApp and other sites are covered by their own policies.

## How long we keep it

- Enquiries that do not become a student file: [24 months from the last contact, to be confirmed]
- Student files: [period to be confirmed, taking tax, company and limitation law into account]
- Newsletter details: until you unsubscribe, then only what we need to respect that choice
- Records and logs that the Rules require us to keep: for the period they set

After that we erase the data, unless a law requires us to keep it longer.

## How we protect it

The site uses encrypted connections. Staff sign in with their own accounts and see only what their role needs. Passwords are stored in hashed form. No system is perfectly secure. If a personal data breach happens, we will inform affected people and the Data Protection Board of India as the law requires.

## Your rights

You may ask us to:

- tell you what personal data we hold and whom we have shared it with
- correct, complete or update it
- erase it, unless we must keep it by law
- record a person who may use these rights for you if you die or cannot act
- resolve a complaint

You may withdraw consent at any time, and we will make that as easy as giving it. This does not affect what was done before. We may then be unable to continue some services.

## Students under 18

A parent or guardian should fill in our forms for a student under 18. We need the verifiable consent of a parent or lawful guardian before we process a child's personal data, as the Act and Rules require. We do not track children or show them targeted advertising.

## Contact and complaints

Write to info@sampurnapathshala.com with the subject "Privacy", or to our office address on the contact page.

Person responsible for privacy questions and complaints: [name and contact details to be supplied].

We aim to answer within [30 days, to be confirmed, and never later than the limit in the Rules]. If you are not satisfied after using our complaint process, you may complain to the Data Protection Board of India.

## Changes

We will post any change here with a new date. If we want to use your data for a new purpose, we will ask you first.` },

  { slug: "terms-and-conditions", title: "Terms and Conditions", intro: "The rules for using this website, and the basis on which we advise students.", body: `
These terms apply to this website and to guidance given by ${company}. If you sign a separate service agreement with us, that agreement comes first where the two differ.

## What we do

We provide information and counselling about studying abroad. This may cover profile evaluation, country, course and university selection, applications, documentation, scholarship and loan assistance, visa preparation, accommodation, flights, orientation and arrival support. Our [Services](/services) page shows which services our own team provides and which we provide with a partner.

## What you agree to do

- Give us true, complete and current information
- Supply only genuine documents, and write your own statements and essays
- Check forms before they are submitted in your name
- Meet the deadlines and pay the fees set by universities, test providers and governments
- Tell us quickly if something changes, including any past visa refusal

## Documents

You are responsible for the accuracy of every document you give us. We may stop working with you if we have good reason to believe a document is false or altered. We may also have to answer lawful questions about it.

## Admission decisions

Universities decide who is admitted, on what conditions and with what funding. We cannot promise admission, a scholarship or a particular result.

## Visa decisions

Only a government can grant a visa. Rules change, sometimes without notice. We help you understand official guidance and organise your papers. We cannot promise a visa, a processing time, or permission to work or settle. [Lawyer to confirm which countries restrict paid immigration advice to licensed advisers, and how our service should be described for each.]

## Partners and other providers

We arrange some services through partnerships, including education loans and accommodation. Banks, landlords, airlines, insurers and test centres have their own terms, and your contract is with them. We will tell you if we receive a commission or other benefit from a university or provider in connection with your case. [Company to confirm its practice.]

## Fees

${feeTerms.new}

## This website

University names, fees, deadlines and visa information come from public sources and may change after the date shown. Check the official source before you act. A listing in our directory is not a claim of partnership. Only universities marked "Official partner university" have a verified agreement with us.

## Intellectual property

The text, design and logo of this site belong to us or are used with permission. You may share links and quote short extracts with credit. University names and marks belong to their owners. Outlines of countries are drawn from Natural Earth, which is in the public domain.

## Limits of our responsibility

We will provide our services with reasonable care and skill. As far as the law allows, we are not responsible for decisions made by universities, governments, lenders or other providers, or for loss caused by incorrect information you gave us. Nothing here removes a right that cannot be excluded under Indian law, including under the Consumer Protection Act, 2019. [Lawyer to review, and to advise on any cap on liability.]

## Changes to services

We may change or stop a service. If you have already paid for it, your written agreement and the law will decide what happens next.

## Law and disputes

Indian law applies. [Courts in Bengaluru, Karnataka to have jurisdiction, subject to consumer law. Lawyer to confirm.] Please write to us first. Most problems can be settled by talking.` },

  { slug: "cookie-policy", title: "Cookie Policy", intro: "The site works without optional cookies. Here is everything it can store.", body: `
Cookies are small files that a website stores in your browser. Local storage works in a similar way.

## What this site stores

| Name | Type | Purpose | How long |
|---|---|---|---|
| sp_cookie_choice | Local storage | Remembers your answer about analytics | Until you clear it |
| sp_invited | Local storage | Makes sure the consultation invitation does not keep appearing | Checked for 30 days |
| utm | Session storage | Notes which advertisement or link brought you here, if any | Until you close the tab |
| sp_session | Cookie | Keeps our staff signed in to the admin area. Visitors never receive it | Up to 12 hours |
| _ga and _ga_* | Cookie, optional | Google Analytics, only if you agree | Up to 2 years |

## Other companies

If you press "Show the map", Google may set its own cookies. If you play a video, YouTube may do the same. If spam protection by Cloudflare is switched on, it may store a short-lived item to check that you are a person.

## Changing your mind

Use "Cookie settings" at the foot of the page when analytics is in use. You can also clear or block cookies in your browser.` },

  { slug: "disclaimer", title: "Disclaimer", intro: "What the information on this site is, and what it cannot promise.", body: `
## General information

This website gives general information about studying abroad. It is not legal, immigration, financial or tax advice, and it cannot replace the official source.

## No guarantees

${company} does not guarantee admission, scholarships, loans, visas, employment, permanent residence or any other result. Those decisions belong to other people and organisations. Please be careful with anyone who tells you otherwise.

## Dates and accuracy

We show when visa and work information was last checked. Rules, fees and deadlines can change the next day. Confirm them on the official page before you pay or apply.

## Universities

Universities are listed so that students can discover them and ask us for guidance. A listing is not an endorsement, a partnership or an agency relationship. Only those marked "Official partner university" have a verified agreement with us.

## Loans, rooms and travel

We work with banks and accommodation providers through partnerships. Each of them decides on its own approval, price and terms.

## External links

We link to other websites for your convenience and do not control what they publish.` },

  { slug: "refund-and-cancellation-policy", title: "Refund and Cancellation Policy", intro: "How cancellations work today, and what still has to be decided before we take payments.", body: `
## Free services

${refundTerms.new} Please tell us as early as you can if you need to change or cancel an appointment.

## Paid services

This website does not take payments. If ${company} offers you a paid service, the written agreement will state the fee, the work included, and the cancellation and refund terms before you pay.

[The company must decide its refund terms with its lawyer before this section is completed. No terms have been assumed. Points to settle: the period in which a student may cancel, how work already done is valued, how refunds are paid and how quickly.]

## Payments to others

Application fees, tuition deposits, test fees, visa fees, health charges, insurance and travel are paid to other organisations. Their own refund rules apply. We can help you find and understand those rules, but we cannot make the refund.

## Events

[Company to confirm whether any events will be paid, and the refund terms if so.]

## Questions

Write to info@sampurnapathshala.com with your reference number.` },

  { slug: "data-protection-and-consent", title: "Data Protection and Consent Policy", intro: "How we ask for consent, how you withdraw it, and how to use your rights.", body: `
This policy sits beside our Privacy Policy. It explains the practical steps under the Digital Personal Data Protection Act, 2023 and the Digital Personal Data Protection Rules, 2025, whose duties come into force in stages.

## How we ask

- Each form says what the information is for, beside the box you tick
- The box is never ticked for you
- Consent to be contacted about your enquiry is separate from consent to receive marketing
- We store the wording you agreed to and the time you agreed

## Newsletter

A subscription starts only after you confirm it from your own inbox. Every newsletter has an unsubscribe link.

## Withdrawing consent

Email info@sampurnapathshala.com with the subject "Withdraw consent", from the address you used or with your reference number. You can also call us. We will confirm what has been stopped and erased, and tell you if anything must be kept by law. Withdrawing is free.

## Asking for your data

Send a request with the subject "My data". We may ask one or two questions to be sure it is you. We will send a summary of the personal data we hold, what we do with it and who has received it.

## Correcting or erasing it

Tell us what is wrong or what you want removed. If we share data with a university or provider at your request, you may need to contact them too.

## Nominating someone

You may name a person who can use your rights if you die or cannot act. [Form and process to be confirmed.]

## Students under 18

We need the verifiable consent of a parent or lawful guardian. [The method of verification must be chosen and approved by the company's lawyer before the relevant duties take effect.]

## Inside the company

- Access is limited by role, and important actions in the dashboard are recorded
- Staff may not copy student data to personal accounts
- Providers who handle data for us must protect it under contract
- We keep a plan for responding to a personal data breach, including notice to affected people and to the Data Protection Board of India [plan to be approved by the company]

## Complaints

Contact: [name, role, email and phone to be supplied]. If you have used our complaint process and remain unhappy, you may approach the Data Protection Board of India.` },
];
