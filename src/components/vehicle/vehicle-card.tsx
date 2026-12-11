import Image from "next/image";
import Link from "next/link";
import type { VehicleCardData } from "@/lib/types";
import { FUEL_LABELS, STATUS_LABELS, TRANSMISSION_LABELS } from "@/lib/labels";
import { cn, formatKm, formatPrice, ordinalOwner } from "@/lib/utils";
import { vehicleEnquiryMessage, vehicleName, waLink } from "@/lib/whatsapp";
import { absoluteUrl } from "@/lib/seo";
import { VehicleArt } from "./vehicle-art";
import { CompareButton, FavouriteButton } from "./vehicle-actions-client";
import { IconArrow, IconWhatsApp } from "@/components/ui/icons";

export function VehicleCard({ v, priority = false, className }: { v: VehicleCardData; priority?: boolean; className?: string }) {
  const name = vehicleName(v);
  const href = `/cars/${v.slug}`;
  const specs = [
    v.manufacturingYear?.toString(),
    formatKm(v.kmDriven),
    v.fuelType ? FUEL_LABELS[v.fuelType] : null,
    v.transmission ? TRANSMISSION_LABELS[v.transmission] : null,
    ordinalOwner(v.ownerCount),
  ].filter(Boolean) as string[];
  const priceRevised = v.previousPrice != null && v.price != null && v.price < v.previousPrice;

  return (
    <article className={cn("group relative flex flex-col bg-graphite/60 ring-1 ring-line transition-[box-shadow,background] duration-700 ease-[var(--ease-lux)] hover:bg-graphite hover:ring-gold/35", className)}>
      <Link href={href} className="relative block aspect-[16/10] overflow-hidden bg-obsidian" aria-label={`View ${name}`}>
        {v.cover ? (
          <Image
            src={v.cover.url}
            alt={v.cover.alt ?? name}
            fill
            sizes="(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 100vw"
            priority={priority}
            className="object-cover transition-transform duration-[1.6s] ease-[var(--ease-lux)] group-hover:scale-[1.04]"
          />
        ) : (
          <VehicleArt id={v.id} body={v.bodyType} make={v.make} model={v.model} showCaption={false} className="h-full w-full transition-transform duration-[1.6s] ease-[var(--ease-lux)] group-hover:scale-[1.03]" />
        )}
        <div className="absolute top-4 left-4 flex gap-2">
          {v.status !== "AVAILABLE" && (
            <span className={cn("px-2.5 py-1 text-[0.6rem] font-semibold tracking-[0.2em] uppercase", v.status === "RESERVED" ? "bg-burgundy text-white" : "bg-white/90 text-obsidian")}>
              {STATUS_LABELS[v.status]}
            </span>
          )}
          {priceRevised && <span className="bg-gold px-2.5 py-1 text-[0.6rem] font-semibold tracking-[0.2em] text-obsidian uppercase">Price revised</span>}
        </div>
        {v.cover && v.isSample && <span className="absolute right-4 bottom-3 bg-obsidian/70 px-2 py-1 text-[0.56rem] tracking-[0.24em] text-white/75 uppercase">Representative image</span>}
        {!v.cover && <span className="absolute right-4 bottom-3 text-[0.58rem] tracking-[0.28em] text-mist/70 uppercase">Photographs to follow</span>}
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow !tracking-[0.22em]">{v.make}</p>
            <h3 className="mt-2 text-xl leading-tight font-normal">
              <Link href={href} className="after:absolute after:inset-0 after:content-[''] focus:outline-none">
                {v.model}
                {v.variant && <span className="ml-2 text-white/50">{v.variant}</span>}
              </Link>
            </h3>
          </div>
          <div className="relative z-10 flex gap-3 pt-1">
            <FavouriteButton id={v.id} />
            <CompareButton id={v.id} />
          </div>
        </div>

        <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-1.5 text-[0.8rem] text-mist">
          {specs.length ? specs.map((s, i) => (
            <li key={s} className="flex items-center gap-4 tabular">
              {i > 0 && <span className="h-3 w-px bg-white/15" aria-hidden />}
              {s}
            </li>
          )) : <li>Full specifications on request</li>}
        </ul>

        <div className="mt-auto flex items-end justify-between gap-4 pt-7">
          <div>
            <p className="text-[0.62rem] tracking-[0.22em] text-mist uppercase">Asking price</p>
            <p className={cn("mt-1 font-display tabular", v.price != null ? "text-2xl font-light text-white" : "text-base whitespace-nowrap text-white/80")}>{formatPrice(v.price)}</p>
          </div>
          <div className="relative z-10 flex items-center gap-2">
            <a
              href={waLink(vehicleEnquiryMessage(name, absoluteUrl(href)))}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`WhatsApp enquiry about ${name}`}
              className="flex h-11 w-11 items-center justify-center border border-white/15 text-white/80 transition-colors duration-500 hover:border-gold hover:text-gold"
            >
              <IconWhatsApp className="h-[18px] w-[18px]" />
            </a>
            <Link href={href} className="flex h-11 items-center gap-2 border border-white/15 px-4 text-[0.66rem] font-semibold tracking-[0.2em] text-white uppercase transition-colors duration-500 hover:border-gold hover:text-gold">
              Details <IconArrow className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
