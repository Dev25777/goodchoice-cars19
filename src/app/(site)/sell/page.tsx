import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/site/page-hero";
import { SellForm } from "@/components/forms/sell-form";
import { Em } from "@/components/ui/button";
import { getSettings } from "@/lib/data/content";
import { waLink, WA_MESSAGES } from "@/lib/whatsapp";

export const metadata = pageMetadata({ title: "Sell Your Car in Belagavi", description: "Sell your car to Good Choice Cars, Belagavi. Share your car’s details and photos online — we’ll review them, call you back and arrange an inspection.", path: "/sell", image: "/images/handover.webp" });

const STEPS = [
  ["Share the details", "Tell us about your car and add a few photographs. It takes about three minutes."],
  ["We call you back", "A member of our team reviews your submission and calls you during showroom hours."],
  ["Inspection", "We inspect the car at a time that suits you, then talk you through our offer."],
  ["Paperwork & payment", "We guide you through RC transfer, NOC and insurance transfer before the handover."],
];

export default async function SellPage() {
  const { business: b } = await getSettings();
  return (
    <>
      <PageHero eyebrow="Sell your car" title={<>Ready for Your Next Drive? <Em>Sell Your Car With Us.</Em></>} intro="A straightforward way to sell your car in Belagavi — reviewed personally, with clear communication at every step." image="/images/handover.webp" crumbs={[{ name: "Sell your car", path: "/sell" }]} />
      <section className="container-site py-20">
        <ol className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="bg-obsidian p-8">
              <span className="font-serif text-xl text-gold italic">{String(i + 1).padStart(2, "0")}</span>
              <h2 className="mt-4 text-lg font-normal">{t}</h2>
              <p className="mt-2 text-sm leading-relaxed text-mist">{d}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="container-site grid gap-16 pb-28 lg:grid-cols-[1fr_20rem]">
        <SellForm />
        <aside className="space-y-8 text-sm leading-relaxed text-mist lg:sticky lg:top-28 lg:self-start">
          <div>
            <p className="eyebrow">Prefer to talk?</p>
            <p className="mt-4">Send your car’s details and photos on WhatsApp and we’ll take it from there.</p>
            <a href={waLink(WA_MESSAGES.sell, b.whatsapp)} target="_blank" rel="noopener noreferrer" className="link-underline mt-4 inline-block text-gold">Sell on WhatsApp</a>
          </div>
          <div className="border-t border-line pt-8">
            <p className="eyebrow">Keep these ready</p>
            <ul className="mt-4 space-y-2">
              <li>Original RC</li><li>Valid insurance</li><li>PUC certificate</li><li>ID and address proof</li><li>Bank NOC, if financed</li><li>Service records, if available</li>
            </ul>
          </div>
        </aside>
      </section>
    </>
  );
}
