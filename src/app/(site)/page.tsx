import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { collectionCounts, inventoryFacets, listVehicles } from "@/lib/data/vehicles";
import { getSettings, getTestimonials } from "@/lib/data/content";
import { COLLECTIONS } from "@/lib/filters";
import { HeroSearch } from "@/components/site/hero-search";
import { VehicleCard } from "@/components/vehicle/vehicle-card";
import { TestimonialList } from "@/components/site/testimonial-list";
import { ButtonLink, Em, Eyebrow, SectionHeading } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { IconArrow, IconWhatsApp } from "@/components/ui/icons";
import { telLink, waLink, WA_MESSAGES } from "@/lib/whatsapp";
import { yearsSince } from "@/lib/utils";

export const revalidate = 300;

export const metadata: Metadata = {
  title: { absolute: "Good Choice Cars — Pre-Owned Cars in Belagavi | Buy, Sell & Exchange" },
  description:
    "Find the car that moves you. Pre-owned cars in Belagavi presented with transparency — buy, sell or exchange, with finance and insurance assistance. Serving Belagavi since 1986.",
  alternates: { canonical: "/" },
};

const WHY = [
  { title: "Transparent pricing", body: "Asking prices are published as they stand, or marked “on request” until they are confirmed. Ask us how any price was arrived at." },
  { title: "Detailed vehicle information", body: "Year, kilometres, ownership, insurance and documents are listed only once we have them, so what you read is what we know." },
  { title: "Personal assistance", body: "Speak to our team on WhatsApp, on the phone or at the showroom — whichever suits you, at your pace." },
  { title: "Inspection information", body: "Where a car has been inspected, its page says when and what was found. Where it hasn’t, we say that too." },
  { title: "Finance & insurance help", body: "We help you approach lenders and insurers with the right paperwork. Terms are always set by the provider." },
  { title: "Documentation support", body: "RC transfer, insurance transfer, NOCs — we guide you through each step so the handover is clean." },
];

export default async function HomePage() {
  const [latest, counts, facets, testimonials, settings] = await Promise.all([
    listVehicles({ take: 6 }),
    collectionCounts(),
    inventoryFacets(),
    getTestimonials(2),
    getSettings(),
  ]);
  const b = settings.business;
  const years = yearsSince(b.foundedYear);
  const collections = counts.filter((c) => c.count > 0);

  return (
    <>
      {/* ── 2 · Cinematic hero ───────────────────────────────── */}
      <section className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden pt-32 pb-10 sm:pb-14">
        <div className="absolute inset-0 -z-20 overflow-hidden">
          <Image src="/images/hero.webp" alt="A dark grey saloon under architectural light in a glass-walled showroom at dusk" fill priority sizes="100vw" className="slow-zoom object-cover object-[70%_center]" />
        </div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-obsidian/95 via-obsidian/55 to-obsidian/10" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-gradient-to-t from-obsidian via-obsidian/70 to-transparent" />
        <div className="grain absolute inset-0 -z-10" />

        <div className="container-site">
          <p className="eyebrow rise flex items-center gap-4"><span className="h-px w-10 bg-gold/70" />Belagavi · Since {b.foundedYear}</p>
          <h1 className="rise rise-1 mt-7 max-w-4xl text-[3rem] leading-[0.98] font-light tracking-[-0.035em] sm:text-7xl lg:text-[6.25rem]">
            Find the Car
            <br />
            That <Em>Moves</Em> You.
          </h1>
          <p className="rise rise-2 mt-8 max-w-xl text-[1.06rem] leading-relaxed text-white/72">
            Discover exceptional pre-owned cars, carefully presented with transparency, confidence and a commitment to quality.
          </p>
          <div className="rise rise-3 mt-10 flex flex-wrap gap-3">
            <ButtonLink href="/cars">Explore Our Cars <IconArrow className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" /></ButtonLink>
            <ButtonLink href="/sell" variant="outline">Sell Your Car</ButtonLink>
          </div>
          <div className="rise rise-4 mt-16 sm:mt-20">
            <HeroSearch facets={facets} />
          </div>
        </div>
      </section>

      {/* ── 3 · Smart discovery ───────────────────────────────── */}
      <section className="py-28 sm:py-36" aria-labelledby="latest-heading">
        <div className="container-site">
          <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
            <SectionHeading eyebrow="The showroom" title={<span id="latest-heading">Currently <Em>in the showroom</Em></span>} intro="Each car is listed with exactly what we know about it — nothing more, nothing less. Ask us for anything you don’t see." />
            <Link href="/cars" className="link-underline shrink-0 text-[0.72rem] font-semibold tracking-[0.22em] text-gold uppercase">View all cars</Link>
          </div>
          {latest.length ? (
            <ul className="mt-16 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {latest.map((v, i) => (
                <Reveal as="li" key={v.id} delay={(i % 3) * 0.08}>
                  <VehicleCard v={v} className="h-full" />
                </Reveal>
              ))}
            </ul>
          ) : (
            <p className="mt-16 text-mist">New arrivals are being prepared. Message us on WhatsApp for the current stock list.</p>
          )}
        </div>
      </section>

      {/* ── 4 · Collections (only those with stock) ────────────── */}
      {collections.length > 0 && (
        <section className="border-y border-line bg-graphite/40 py-28 sm:py-36" aria-labelledby="collections-heading">
          <div className="container-site">
            <SectionHeading eyebrow="Collections" title={<span id="collections-heading">Browse by <Em>the way you drive</Em></span>} />
            <ul className="mt-16 grid border-t border-l border-line sm:grid-cols-2 lg:grid-cols-4">
              {collections.map((c, i) => {
                const meta = COLLECTIONS[c.key];
                const href = c.key === "luxury" ? "/luxury" : c.key === "recent" ? "/recently-added" : `/cars?collection=${c.key}`;
                return (
                  <li key={c.key} className="border-r border-b border-line bg-obsidian">
                    <Link href={href} className="group flex h-full min-h-56 flex-col justify-between p-8 transition-colors duration-700 hover:bg-graphite">
                      <span className="flex items-start justify-between">
                        <span className="font-serif text-lg text-gold/80 italic tabular">{String(i + 1).padStart(2, "0")}</span>
                        <span className="text-xs text-mist tabular">{c.count} {c.count === 1 ? "car" : "cars"}</span>
                      </span>
                      <span>
                        <span className="block font-display text-2xl font-light text-white">{meta.label}</span>
                        <span className="mt-2 block text-sm text-mist">{meta.blurb}</span>
                        <span className="mt-6 flex items-center gap-2 text-[0.66rem] font-semibold tracking-[0.22em] text-gold uppercase opacity-70 transition-opacity duration-500 group-hover:opacity-100">
                          Explore <IconArrow className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-1" />
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {/* ── 5 · Why Good Choice Cars ──────────────────────────── */}
      <section className="py-28 sm:py-36" aria-labelledby="why-heading">
        <div className="container-site grid gap-16 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <SectionHeading eyebrow="Why Good Choice" title={<span id="why-heading">{years} years of <Em>straight answers</Em></span>} intro={`Since ${b.foundedYear}, families across Belagavi have bought and sold their cars with us. The approach has never changed: tell people what we know, and help them decide in their own time.`} />
              <div className="relative mt-12 aspect-[4/3] overflow-hidden">
                <Image src="/images/showroom.webp" alt="Two cars in a softly lit showroom interior" fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
              </div>
            </div>
          </div>
          <ol className="lg:col-span-7">
            {WHY.map((w, i) => (
              <Reveal as="li" key={w.title} className="grid grid-cols-[3.5rem_1fr] gap-4 border-t border-line py-10 last:border-b">
                <span className="font-serif text-2xl text-gold/80 italic tabular">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="text-xl font-normal">{w.title}</h3>
                  <p className="mt-3 max-w-lg leading-relaxed text-mist">{w.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ── 6 · Sell your car ─────────────────────────────────── */}
      <section className="relative isolate overflow-hidden bg-ivory py-28 text-obsidian sm:py-36" aria-labelledby="sell-heading">
        <div className="container-site grid items-center gap-16 lg:grid-cols-2">
          <div>
            <p className="eyebrow flex items-center gap-4 !text-burgundy"><span className="h-px w-8 bg-burgundy/60" />Sell your car</p>
            <h2 id="sell-heading" className="mt-6 text-[2.2rem] leading-[1.06] font-light !text-obsidian sm:text-5xl">
              Ready for Your Next Drive? <span className="font-serif text-burgundy italic">Sell Your Car With Us.</span>
            </h2>
            <p className="mt-6 max-w-lg leading-relaxed text-obsidian/70">
              Tell us about your car in a few minutes. We review every submission personally, call you back, and arrange an inspection at a time that suits you.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/sell" className="group inline-flex items-center gap-3 bg-obsidian px-7 py-3.5 text-[0.72rem] font-semibold tracking-[0.22em] text-white uppercase transition-colors duration-500 hover:bg-burgundy">
                Get a Selling Enquiry <IconArrow className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
              </Link>
              <a href={waLink(WA_MESSAGES.sell, b.whatsapp)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 border border-obsidian/25 px-7 py-3.5 text-[0.72rem] font-semibold tracking-[0.22em] uppercase transition-colors duration-500 hover:border-obsidian">
                <IconWhatsApp className="h-4 w-4" /> On WhatsApp
              </a>
            </div>
          </div>
          <ol className="grid gap-px bg-obsidian/10 sm:grid-cols-2">
            {[
              ["Vehicle details", "Make, model, variant, year and kilometres."],
              ["Photographs", "Upload a few clear photos from your phone."],
              ["Ownership & insurance", "Number of owners and insurance validity."],
              ["Your expectation", "Share the price you have in mind."],
            ].map(([t, d], i) => (
              <li key={t} className="bg-ivory p-8">
                <span className="font-serif text-lg text-burgundy italic">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-4 text-lg font-medium !text-obsidian">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-obsidian/60">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── 7 · Exchange ──────────────────────────────────────── */}
      <section className="relative isolate overflow-hidden py-28 sm:py-40" aria-labelledby="exchange-heading">
        <Image src="/images/detail.webp" alt="" fill sizes="100vw" className="-z-20 object-cover opacity-50" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-l from-obsidian via-obsidian/80 to-obsidian/20" />
        <div className="container-site flex justify-end">
          <div className="max-w-xl">
            <Eyebrow>Exchange</Eyebrow>
            <h2 id="exchange-heading" className="mt-6 text-[2.6rem] leading-[1.02] font-light sm:text-6xl">Upgrade <Em>Your Drive.</Em></h2>
            <p className="mt-6 leading-relaxed text-white/70">
              Bring your current car, choose your next one. Tell us what you drive today and what you’d like to drive next — we’ll evaluate your car and explain the difference, clearly.
            </p>
            <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-line pt-8 text-sm">
              <div><dt className="text-mist">Step one</dt><dd className="mt-1 text-white">Your current car</dd></div>
              <div><dt className="text-mist">Step two</dt><dd className="mt-1 text-white">The car you want</dd></div>
              <div><dt className="text-mist">Step three</dt><dd className="mt-1 text-white">A clear valuation</dd></div>
            </dl>
            <ButtonLink href="/exchange" className="mt-10">Start an Exchange <IconArrow className="h-4 w-4" /></ButtonLink>
          </div>
        </div>
      </section>

      {/* ── 8 · Customer trust ────────────────────────────────── */}
      <section className="border-t border-line py-28 sm:py-36" aria-labelledby="trust-heading">
        <div className="container-site">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <SectionHeading eyebrow="In their words" title={<span id="trust-heading">Trusted in Belagavi <Em>since {b.foundedYear}</Em></span>} />
            </div>
            <dl className="grid grid-cols-2 gap-px self-end bg-line lg:col-span-7">
              <div className="bg-obsidian p-8">
                <dt className="text-[0.66rem] tracking-[0.22em] text-mist uppercase">{b.reviews.source} rating</dt>
                <dd className="mt-3 font-display text-5xl font-light text-white tabular">{b.reviews.rating.toFixed(1)}<span className="text-xl text-mist"> / 5</span></dd>
                <dd className="mt-2 text-sm text-mist">from around {b.reviews.count} reviews</dd>
              </div>
              <div className="bg-obsidian p-8">
                <dt className="text-[0.66rem] tracking-[0.22em] text-mist uppercase">In business</dt>
                <dd className="mt-3 font-display text-5xl font-light text-white tabular">{years}<span className="text-xl text-mist"> years</span></dd>
                <dd className="mt-2 text-sm text-mist">Serving Belagavi since {b.foundedYear}</dd>
              </div>
            </dl>
          </div>
          {testimonials.length > 0 && (
            <div className="mt-16">
              <TestimonialList items={testimonials} />
            </div>
          )}
          <div className="mt-10 flex flex-wrap gap-8 text-[0.72rem] font-semibold tracking-[0.22em] uppercase">
            <Link href="/testimonials" className="link-underline text-gold">More from our customers</Link>
            <a href={b.reviews.url} target="_blank" rel="noopener noreferrer" className="link-underline text-white/70">Read reviews on Google</a>
          </div>
        </div>
      </section>

      {/* ── 9 · Final conversion ──────────────────────────────── */}
      <section className="relative isolate overflow-hidden py-32 sm:py-44" aria-labelledby="final-heading">
        <Image src="/images/handover.webp" alt="" fill sizes="100vw" className="-z-20 object-cover opacity-35" />
        <div className="absolute inset-0 -z-10 bg-obsidian/60" />
        <div className="container-site text-center">
          <p className="eyebrow">Good Choice Cars</p>
          <h2 id="final-heading" className="mx-auto mt-7 max-w-4xl text-[2.5rem] leading-[1.04] font-light sm:text-6xl lg:text-7xl">
            Your Next Car Is <Em>Closer</Em> Than You Think.
          </h2>
          <div className="mt-12 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/cars">Browse Cars</ButtonLink>
            <ButtonLink href={telLink(b.phone)} variant="outline">Speak to Our Team</ButtonLink>
            <ButtonLink href={waLink(WA_MESSAGES.general, b.whatsapp)} variant="outline"><IconWhatsApp className="h-4 w-4" /> WhatsApp Us</ButtonLink>
          </div>
          <p className="mt-12 text-sm text-mist">{b.address.line1}, {b.address.line2}, {b.address.city} · {b.hours.summary}</p>
        </div>
      </section>
    </>
  );
}
