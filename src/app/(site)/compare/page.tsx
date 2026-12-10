import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { getVehiclesByIds } from "@/lib/data/vehicles";
import { FUEL_LABELS, TRANSMISSION_LABELS, BODY_LABELS } from "@/lib/labels";
import { formatDate, formatKm, formatNumber, formatPrice, ordinalOwner } from "@/lib/utils";
import { COMPARE_MAX } from "@/lib/labels";
import type { PublicVehicle } from "@/lib/types";
import { PageHero } from "@/components/site/page-hero";
import { VehicleArt } from "@/components/vehicle/vehicle-art";
import { CompareSync, RemoveFromCompare } from "./compare-client";
import { vehicleEnquiryMessage, vehicleName, waLink } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Compare Cars", description: "Compare up to four pre-owned cars side by side.", alternates: { canonical: "/compare" }, robots: { index: false, follow: true } };

type Props = { searchParams: Promise<{ ids?: string }> };

const ROWS: { label: string; get: (v: PublicVehicle) => string | null }[] = [
  { label: "Asking price", get: (v) => (v.price != null ? formatPrice(v.price) : null) },
  { label: "Model year", get: (v) => v.manufacturingYear?.toString() ?? null },
  { label: "Kilometres", get: (v) => formatKm(v.kmDriven) },
  { label: "Fuel", get: (v) => (v.fuelType ? FUEL_LABELS[v.fuelType] : null) },
  { label: "Transmission", get: (v) => (v.transmission ? TRANSMISSION_LABELS[v.transmission] : null) },
  { label: "Body type", get: (v) => (v.bodyType ? BODY_LABELS[v.bodyType] : null) },
  { label: "Ownership", get: (v) => ordinalOwner(v.ownerCount) },
  { label: "Engine", get: (v) => (v.engineCc ? `${formatNumber(v.engineCc)} cc` : null) },
  { label: "Insurance", get: (v) => [v.insuranceType, v.insuranceValidTill && `till ${formatDate(v.insuranceValidTill)}`].filter(Boolean).join(", ") || null },
  { label: "Features", get: (v) => (v.features.length ? v.features.map((f) => f.label).join(", ") : null) },
  { label: "Inspection", get: (v) => (v.inspection ? `Inspected${v.inspection.inspectedAt ? ` ${formatDate(v.inspection.inspectedAt)}` : ""}${v.inspection.summary ? ` — ${v.inspection.summary}` : ""}` : null) },
];

export default async function ComparePage({ searchParams }: Props) {
  const ids = ((await searchParams).ids ?? "").split(",").filter(Boolean).slice(0, COMPARE_MAX);
  const vehicles = await getVehiclesByIds(ids);
  return (
    <>
      <CompareSync ids={ids} />
      <PageHero eyebrow="Compare" title="Side by side" intro={`Compare up to ${COMPARE_MAX} cars. Add cars using the compare button on any listing.`} crumbs={[{ name: "Compare", path: "/compare" }]} />
      <section className="container-site py-16">
        {vehicles.length === 0 ? (
          <div className="border border-line px-8 py-20 text-center">
            <p className="font-display text-2xl font-light text-white">No cars selected yet.</p>
            <p className="mt-4 text-mist">Use the compare icon on any car to add it here.</p>
            <Link href="/cars" className="link-underline mt-8 inline-block text-[0.72rem] font-semibold tracking-[0.2em] text-gold uppercase">Browse cars</Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[44rem] table-fixed border-collapse text-left">
              <caption className="sr-only">Comparison of selected cars</caption>
              <thead>
                <tr>
                  <th scope="col" className="w-44 align-bottom"><span className="sr-only">Attribute</span></th>
                  {vehicles.map((v) => (
                    <th key={v.id} scope="col" className="px-3 pb-6 align-top font-normal">
                      <div className="relative aspect-[16/10] overflow-hidden bg-graphite">
                        {v.images[0] ? <Image src={v.images[0].url} alt={vehicleName(v)} fill sizes="25vw" className="object-cover" /> : <VehicleArt id={v.id} body={v.bodyType} make={v.make} model={v.model} showCaption={false} className="h-full w-full" />}
                      </div>
                      <p className="eyebrow mt-4">{v.make}</p>
                      <Link href={`/cars/${v.slug}`} className="mt-1 block text-lg text-white hover:text-gold">{v.model} {v.variant && <span className="text-white/50">{v.variant}</span>}</Link>
                      <div className="mt-3 flex gap-4 text-xs">
                        <a href={waLink(vehicleEnquiryMessage(vehicleName(v)))} target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">WhatsApp</a>
                        <RemoveFromCompare id={v.id} />
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r) => (
                  <tr key={r.label} className="border-t border-line">
                    <th scope="row" className="py-4 pr-4 text-sm font-normal text-mist">{r.label}</th>
                    {vehicles.map((v) => {
                      const val = r.get(v);
                      return <td key={v.id} className={val ? "px-3 py-4 text-sm text-white tabular" : "px-3 py-4 text-sm text-white/30"}>{val ?? "On request"}</td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
