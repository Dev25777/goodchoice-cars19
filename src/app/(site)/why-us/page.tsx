import Image from "next/image";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/site/page-hero";
import { ButtonLink, Em, SectionHeading } from "@/components/ui/button";
import { getSettings } from "@/lib/data/content";
import { yearsSince } from "@/lib/utils";

export const revalidate = 600;
export const metadata = pageMetadata({ title: "Why Choose Good Choice Cars", description: "Transparent pricing, detailed vehicle information and personal assistance — how Good Choice Cars has helped Belagavi buy and sell cars since 1986.", path: "/why-us", image: "/images/showroom.webp" });

const PRINCIPLES = [
  ["Transparent pricing", "Asking prices are published as they stand. Where a price is still being confirmed, the listing says “on request” rather than showing a placeholder figure."],
  ["Detailed vehicle information", "Each listing carries the year, kilometres, ownership, insurance and document details that we have actually recorded. Missing details are labelled, not guessed."],
  ["Inspection information", "If a car has been inspected, its page shows when and the summary. We do not display verification badges for checks that haven’t been done."],
  ["Personal assistance", "Talk to our team on WhatsApp, on the phone or in person at the showroom in Shivaji Nagar, every day from 9 AM to 8 PM."],
  ["Finance & insurance help", "We help you approach lenders and insurers with the right paperwork. Rates, eligibility and cover are always set by the provider."],
  ["Documentation assistance", "We guide you through RC transfer, insurance transfer and bank NOCs so the handover is clean and complete."],
  ["Buy, sell or exchange", "One showroom for every direction: buy your next car, sell your current one, or exchange one for the other."],
];

export default async function WhyUsPage() {
  const { business: b } = await getSettings();
  return (
    <>
      <PageHero eyebrow="Why Good Choice" title={<>{yearsSince(b.foundedYear)} years of <Em>straight answers.</Em></>} intro={`Serving Belagavi since ${b.foundedYear}. Here is what you can expect from us — and what we will never claim.`} image="/images/showroom.webp" crumbs={[{ name: "Why us", path: "/why-us" }]} />
      <section className="container-site py-24">
        <ol className="border-t border-line">
          {PRINCIPLES.map(([t, d], i) => (
            <li key={t} className="grid gap-4 border-b border-line py-10 md:grid-cols-[6rem_18rem_1fr] md:gap-10">
              <span className="font-serif text-3xl text-gold/80 italic tabular">{String(i + 1).padStart(2, "0")}</span>
              <h2 className="text-2xl font-light">{t}</h2>
              <p className="max-w-2xl leading-relaxed text-mist">{d}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="container-site grid items-center gap-16 pb-28 lg:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden"><Image src="/images/handover.webp" alt="Car keys being handed over inside a car" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" /></div>
        <div>
          <SectionHeading eyebrow="See for yourself" title="Visit the showroom" intro={`${b.address.line1}, ${b.address.line2}, ${b.address.city}. ${b.hours.summary}.`} />
          <div className="mt-10 flex flex-wrap gap-3"><ButtonLink href="/cars">Browse cars</ButtonLink><ButtonLink href="/contact" variant="outline">Get directions</ButtonLink></div>
        </div>
      </section>
    </>
  );
}
