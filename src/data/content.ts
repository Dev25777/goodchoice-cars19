/**
 * Seed / fallback editorial content. Testimonials are limited to genuine
 * Google review excerpts — never add invented reviews here.
 */
export const SEED_TESTIMONIALS = [
  {
    authorName: "Google reviewer",
    location: "Belagavi",
    rating: 5,
    body: "Excellent service and a great experience with Good Choice Cars. The staff was helpful, polite, and professional. The car was in good condition and the overall process was smooth and hassle-free.",
    source: "GOOGLE" as const,
    reviewDate: "2026-09-15",
    sortOrder: 1,
  },
  {
    authorName: "Google reviewer",
    location: "Raichur",
    rating: 5,
    // Paraphrased summary, not a verbatim quote. Owner: replace with the exact review text from Google.
    body: "A customer who travelled from Raichur rated the experience five stars, praising the best price and the service received.",
    source: "GOOGLE" as const,
    reviewDate: "2024-01-15",
    sortOrder: 2,
  },
];

export const SEED_FAQS = [
  { category: "Buying", question: "How do I find out the price of a car listed as “Price on request”?", answer: "Send us a WhatsApp message from the car's page or call the showroom. We'll share the current asking price, full details and availability for that specific vehicle." },
  { category: "Buying", question: "Can I see and test drive a car before deciding?", answer: "Yes. Request a test drive or a showroom visit from any car page, or call us. Please bring a valid driving licence for a test drive." },
  { category: "Buying", question: "Can I see the vehicle's documents?", answer: "Yes. We share the RC, insurance and any available service records for the vehicle you are interested in before you commit. Where a document has been checked by our team, the car's page says so." },
  { category: "Buying", question: "Is the listed price negotiable?", answer: "Where a price is open to discussion, the car's page says so. Otherwise, speak to our team — we'll always explain how a price has been arrived at." },
  { category: "Selling", question: "How does selling my car to Good Choice Cars work?", answer: "Share your car's details and a few photographs through the Sell Your Car form. Our team reviews them, contacts you, and arranges an inspection at a convenient time before making an offer." },
  { category: "Selling", question: "Which documents do I need to sell my car?", answer: "Typically the original RC, valid insurance, PUC certificate, your ID and address proof, service records if available, and a bank NOC if the car was financed. Our team will confirm exactly what is needed for your vehicle." },
  { category: "Exchange", question: "Can I exchange my current car for one of yours?", answer: "Yes. Use the Exchange form to tell us about your current car and the car you'd like. We'll evaluate your vehicle and explain the difference payable." },
  { category: "Finance", question: "Do you help with car loans?", answer: "We assist with finance applications through lending partners. Interest rates, eligibility and approval are decided by the lender, and the EMI calculator on this site gives indicative estimates only." },
  { category: "Insurance", question: "Can you help with insurance renewal?", answer: "Yes. We assist with insurance renewal and transfer. Premiums and cover are set by the insurer; we help you with the paperwork." },
  { category: "Visiting", question: "Where are you located and when are you open?", answer: "We're near Aqsa Masjid, Ashok Nagar, Shivaji Nagar, Belagavi 590016, and open every day from 9:00 AM to 8:00 PM." },
];

export const SEED_POSTS = [
  {
    slug: "used-car-inspection-checklist",
    title: "Before You Buy: A Calm, Thorough Used-Car Checklist",
    excerpt: "What to look at, what to ask for, and what to drive over — a practical checklist for buying a pre-owned car with confidence.",
    tags: ["Buying", "Guides"],
    content: `Buying a pre-owned car is mostly about patience. The right car rarely announces itself in the first five minutes; it reveals itself in the paperwork, the cold start and the drive.

## Start with the documents
- Registration Certificate (RC): the chassis and engine numbers should match the vehicle.
- Insurance: check the validity date and the type of cover.
- Service records: regular service intervals matter more than low kilometres.
- PUC certificate and, if the car was financed, the bank NOC.

## Walk around the car in daylight
- Look along the panels for uneven gaps or a change in paint texture.
- Check all four tyres for even wear, and look at the manufacturing date on the sidewall.
- Open and close every door, the bonnet and the boot.

## The cold start
Ask for the engine to be started when it is cold. Listen for rattles that fade, and watch the exhaust for smoke.

## The drive
Drive over a broken stretch as well as a smooth one. The steering should feel straight, braking should be even, and gear changes — manual or automatic — should be clean.

## Ask questions
A good dealer will tell you what they know and what they do not. At Good Choice Cars we'll share the documents for any car you are serious about, and we will not claim a check has been done unless it has.`,
  },
  {
    slug: "documents-to-sell-your-car-karnataka",
    title: "Selling Your Car in Karnataka: The Documents You'll Need",
    excerpt: "A plain-language guide to the paperwork involved in selling a used car, so the handover is quick and clean.",
    tags: ["Selling", "Documentation"],
    content: `Selling a car is straightforward when the paperwork is ready before the buyer is. Here is what is usually needed.

## The essentials
- The original Registration Certificate (RC).
- A valid insurance policy — it will be transferred to the new owner.
- A valid Pollution Under Control (PUC) certificate.
- Your identity and address proof.

## If the car was financed
If there was a loan on the car, you will need a No Objection Certificate (NOC) from the lender and the hypothecation removed from the RC.

## Ownership transfer
Transfer of ownership is done through the RTO using the prescribed forms. Your dealer can guide you through the process; until the transfer is complete, keep copies of everything you sign.

## Service history
Service records are not mandatory, but they genuinely help a buyer trust the car — and they usually help the price.

Requirements can change, so always confirm the current process with the RTO or with our team before you begin.`,
  },
  {
    slug: "understanding-used-car-emi",
    title: "Understanding Your Used-Car EMI",
    excerpt: "How down payment, tenure and interest rate shape your monthly instalment — and why the calculator is only the beginning.",
    tags: ["Finance"],
    content: `An EMI is the fixed monthly amount that repays a loan over a set period. Three things shape it.

## Down payment
The more you pay upfront, the smaller the loan — and the less interest you pay over its life.

## Tenure
A longer tenure lowers the monthly EMI but increases the total interest paid. A shorter tenure does the opposite.

## Interest rate
Lenders set the rate based on your profile, the car's age and their own policies. Used-car loan rates are often different from new-car rates.

## Use the calculator as a guide
Our EMI calculator gives an indicative estimate. Actual rates, eligibility, approval and terms are confirmed only by the finance provider. Talk to our team and we'll help you approach a lender with the right documents.`,
  },
];
