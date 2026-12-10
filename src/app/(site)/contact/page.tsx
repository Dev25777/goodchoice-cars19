import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/site/page-hero";
import { MapEmbed } from "@/components/site/map-embed";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { getSettings } from "@/lib/data/content";
import { telLink, waLink, WA_MESSAGES } from "@/lib/whatsapp";
import { Em } from "@/components/ui/button";

export const revalidate = 600;
export const metadata = pageMetadata({ title: "Contact Good Choice Cars, Belagavi", description: "Visit Good Choice Cars near Aqsa Masjid, Ashok Nagar, Shivaji Nagar, Belagavi 590016. Open every day 9 AM – 8 PM. Call or WhatsApp +91 87488 85246.", path: "/contact" });

export default async function ContactPage() {
  const { business: b } = await getSettings();
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${b.geo.lat},${b.geo.lng}`;
  return (
    <>
      <PageHero eyebrow="Contact" title={<>Come by, <Em>or say hello.</Em></>} intro={`${b.hours.summary}. We usually reply on WhatsApp within showroom hours.`} crumbs={[{ name: "Contact", path: "/contact" }]} />
      <section className="container-site grid gap-px bg-line py-0 md:grid-cols-3">
        {[
          { k: "Call", v: b.phoneDisplay, href: telLink(b.phone) },
          { k: "WhatsApp", v: b.phoneDisplay, href: waLink(WA_MESSAGES.general, b.whatsapp) },
          { k: "Email", v: b.email, href: `mailto:${b.email}` },
        ].map((c) => (
          <a key={c.k} href={c.href} {...(c.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="group bg-obsidian p-10 transition-colors hover:bg-graphite">
            <span className="eyebrow">{c.k}</span>
            <span className="mt-4 block font-display text-xl font-light break-all text-white group-hover:text-gold sm:text-2xl">{c.v}</span>
          </a>
        ))}
      </section>
      <section className="container-site grid gap-16 py-24 lg:grid-cols-2">
        <div>
          <address className="not-italic">
            <p className="eyebrow">Showroom</p>
            <p className="mt-5 font-display text-2xl leading-snug font-light text-white">{b.address.line1}<br />{b.address.line2}, {b.address.city}<br />{b.address.state} {b.address.postalCode}</p>
            <p className="mt-5 text-mist">{b.hours.days} · {b.hours.summary.replace(/^Open every day,\s*/i, "")}</p>
          </address>
          <div className="relative mt-10 aspect-[4/3] overflow-hidden ring-1 ring-line">
            <MapEmbed lat={b.geo.lat} lng={b.geo.lng} title="Map showing Good Choice Cars, Shivaji Nagar, Belagavi" className="absolute inset-0 h-full w-full" />
          </div>
          <a href={directions} target="_blank" rel="noopener noreferrer" className="link-underline mt-5 inline-block text-[0.72rem] font-semibold tracking-[0.22em] text-gold uppercase">Get directions</a>
        </div>
        <div className="border border-line bg-graphite/40 p-8 sm:p-10">
          <p className="text-[0.7rem] font-semibold tracking-[0.24em] text-white uppercase">Send us a message</p>
          <div className="mt-8"><EnquiryForm type="GENERAL" fields={["email", "vehicleText", "message"]} submitLabel="Send message" /></div>
        </div>
      </section>
    </>
  );
}
