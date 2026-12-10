import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getVehicleBySlug } from "@/lib/data/vehicles";
import { getSettings } from "@/lib/data/content";
import { specRows, trustItems } from "@/lib/vehicle-view";
import { formatDate, formatPrice } from "@/lib/utils";
import { vehicleName } from "@/lib/whatsapp";
import { absoluteUrl } from "@/lib/seo";
import { VehicleArt } from "@/components/vehicle/vehicle-art";
import { PrintButton } from "./print-button";

type Props = { params: Promise<{ slug: string }> };
export const revalidate = 120;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const v = await getVehicleBySlug((await params).slug);
  return { title: v ? `${vehicleName(v)} — brochure` : "Brochure", robots: { index: false, follow: false } };
}

/** Print-optimised vehicle sheet. "Save as PDF" from the print dialog produces the downloadable brochure. */
export default async function BrochurePage({ params }: Props) {
  const v = await getVehicleBySlug((await params).slug);
  if (!v) notFound();
  const { business: b } = await getSettings();
  const name = vehicleName(v);
  return (
    <div className="min-h-screen bg-white text-[#17191D] print:min-h-0">
      <div className="no-print sticky top-0 z-10 flex items-center justify-between border-b border-black/10 bg-white/95 px-6 py-3 text-sm backdrop-blur">
        <span className="text-black/60">Choose “Save as PDF” in the print dialog to download.</span>
        <PrintButton />
      </div>
      <article className="mx-auto max-w-[200mm] px-8 py-10 print:px-0 print:py-0">
        <header className="flex items-end justify-between border-b border-[#C6A66B] pb-5">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.4em] text-[#8a6f3e]">GOOD CHOICE CARS</p>
            <p className="mt-1 text-[10px] tracking-[0.2em] text-black/50">BELAGAVI · EST. {b.foundedYear}</p>
          </div>
          <p className="text-right text-[11px] text-black/60">{v.stockCode}<br />{formatDate(new Date())}</p>
        </header>
        <h1 className="mt-8 font-display text-4xl font-light !text-[#08090B]">{v.make} {v.model}</h1>
        {v.variant && <p className="font-serif text-2xl text-black/55 italic">{v.variant}</p>}
        <div className="relative mt-6 aspect-[16/9] overflow-hidden bg-[#17191D]">
          {v.images[0] ? <Image src={v.images[0].url} alt={name} fill sizes="800px" className="object-cover" /> : <VehicleArt id={v.id} body={v.bodyType} make={v.make} model={v.model} variant={v.variant} className="h-full w-full" />}
        </div>
        <div className="mt-6 flex items-baseline justify-between border-y border-black/10 py-4">
          <span className="text-[10px] tracking-[0.3em] text-black/50 uppercase">Asking price</span>
          <span className="font-display text-2xl">{formatPrice(v.price)}</span>
        </div>
        <dl className="mt-6 grid grid-cols-2 gap-x-10 text-[12px]">
          {specRows(v).map((r) => (
            <div key={r.label} className="flex justify-between border-b border-black/10 py-2">
              <dt className="text-black/55">{r.label}</dt>
              <dd className={r.value ? "" : "text-black/35"}>{r.value ?? "On request"}</dd>
            </div>
          ))}
        </dl>
        {v.description && <p className="mt-6 text-[13px] leading-relaxed text-black/75">{v.description}</p>}
        <h2 className="mt-8 text-[10px] font-semibold tracking-[0.3em] !text-[#8a6f3e] uppercase">Documentation &amp; disclosures</h2>
        <ul className="mt-3 text-[11.5px] leading-relaxed">
          {trustItems(v).map((t) => (
            <li key={t.label} className="grid grid-cols-[9rem_1fr] gap-4 border-b border-black/10 py-2"><span className="text-black/55">{t.label}</span><span>{t.detail}</span></li>
          ))}
        </ul>
        <footer className="mt-8 border-t border-[#C6A66B] pt-4 text-[11px] leading-relaxed text-black/60">
          {b.legalName} · {b.address.line1}, {b.address.line2}, {b.address.city}, {b.address.state} {b.address.postalCode} · {b.phoneDisplay} · {b.email} · {b.hours.summary}
          <br />
          {absoluteUrl(`/cars/${v.slug}`)} — Details are subject to change and confirmation at the showroom. This sheet is not an offer or contract.
        </footer>
      </article>
    </div>
  );
}
