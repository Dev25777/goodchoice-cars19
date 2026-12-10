import { pageMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/site/legal-page";

export const metadata = pageMetadata({ title: "Privacy Policy", description: "How Good Choice Cars collects, uses and protects your personal data.", path: "/privacy" });

const BODY = `This policy explains how GOOD CHOICE CARS ("we", "us"), near Aqsa Masjid, Ashok Nagar, Shivaji Nagar, Belagavi, Karnataka 590016, handles personal data collected through this website, in line with the Digital Personal Data Protection Act, 2023 and other applicable Indian law.

## What we collect
- Contact details you submit: name, mobile and WhatsApp number, email address.
- Details about a vehicle you want to buy, sell or exchange, including photographs you upload.
- Finance enquiry details you choose to share, such as employment type and monthly income.
- Technical data: a hashed (not stored in readable form) IP address, browser type, and the page from which you submitted an enquiry.
- Favourites, compare lists and recently viewed cars are stored only in your own browser, not on our servers.

## Why we use it
- To respond to your enquiry and arrange test drives, visits, callbacks, inspections and valuations.
- To help you with finance or insurance, only when you ask us to.
- To send acknowledgements and updates about your enquiry by email or, with your consent, on WhatsApp.
- To keep our website secure and prevent spam and abuse.

We do not sell your personal data.

## Sharing
We share your data only where needed to help you: for example with a lender or insurer you ask us to approach, our email and messaging providers, and our hosting provider. We may disclose data where required by law.

## Retention
Enquiry records are kept for as long as needed to serve you and meet legal and accounting obligations, and are then deleted or anonymised. Photographs submitted with sell or exchange enquiries are deleted when they are no longer needed.

## Your rights
You may ask to access, correct or erase your personal data, withdraw consent for WhatsApp updates, or raise a grievance. Write to goodchoicecarssale@gmail.com or call +91 87488 85246. We will respond within a reasonable time.

## Analytics
If analytics is enabled, we use Google Analytics 4 with IP anonymisation and advertising features turned off, to understand how the site is used.

## Changes
We may update this policy from time to time. The date at the top shows the latest version.`;

export default function PrivacyPage() {
  return <LegalPage title="Privacy Policy" path="/privacy" updated="10 December 2026" body={BODY} />;
}
