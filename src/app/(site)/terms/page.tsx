import { pageMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/site/legal-page";

export const metadata = pageMetadata({ title: "Terms and Conditions", description: "Terms for using the Good Choice Cars website.", path: "/terms" });

const BODY = `By using this website you agree to these terms.

## Vehicle information
We take care to present each vehicle accurately. Specifications, prices, availability and photographs are provided in good faith, may change without notice, and must be confirmed at the showroom before purchase. A listing is an invitation to enquire, not an offer capable of acceptance.

## Prices
Prices are in Indian Rupees. Unless stated otherwise, they exclude RTO transfer charges, insurance changes, financing costs and other applicable fees. "Price on request" means the price will be confirmed by our team.

## Finance and insurance
Our EMI calculator provides indicative estimates only. Interest rates, eligibility, approval and loan terms are decided solely by the finance provider. Insurance premiums and cover are decided by the insurer.

## Sell and exchange enquiries
Submitting a sell or exchange enquiry does not create an obligation for either party. Any offer we make is subject to physical inspection and verification of documents.

## Acceptable use
Do not misuse the website, submit false information, upload unlawful content, or attempt to interfere with its security.

## Intellectual property
Website content and design belong to GOOD CHOICE CARS or its licensors. Vehicle manufacturer names are the property of their respective owners and are used only to describe vehicles.

## Liability
To the extent permitted by law, we are not liable for indirect losses arising from use of this website. Nothing in these terms limits rights you have under consumer protection law.

## Governing law
These terms are governed by the laws of India. Courts at Belagavi, Karnataka have jurisdiction.

## Contact
goodchoicecarssale@gmail.com · +91 87488 85246`;

export default function TermsPage() {
  return <LegalPage title="Terms and Conditions" path="/terms" updated="10 December 2026" body={BODY} />;
}
