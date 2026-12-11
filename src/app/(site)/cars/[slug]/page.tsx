import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getVehicleBySlug, similarVehicles } from "@/lib/data/vehicles";
import { getSettings } from "@/lib/data/content";
import { STATUS_LABELS } from "@/lib/labels";
import { cn, formatDate, formatPrice } from "@/lib/utils";
import { telLink, vehicleEnquiryMessage, vehicleName, waLink } from "@/lib/whatsapp";
import { absoluteUrl, breadcrumbJsonLd, carJsonLd } from "@/lib/seo";
import { specRows, trustItems, youtubeId } from "@/lib/vehicle-view";
import { JsonLd } from "@/components/site/json-ld";
import { Gallery } from "@/components/vehicle/gallery";
import { VehicleArt } from "@/components/vehicle/vehicle-art";
import { ActionPanel } from "@/components/vehicle/action-panel";
import { CompareButton, FavouriteButton, ShareButton, TrackRecentlyViewed } from "@/components/vehicle/vehicle-actions-client";
import { InventoryGrid } from "@/components/inventory/inventory-grid";
import { IconPhone, IconPrint, IconWhatsApp } from "@/components/ui/icons";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 120;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const v = await getVehicleBySlug((await params).slug);
  if (!v) return { title: "Car not found", robots: { index: false } };
  const name = vehicleName(v);
  const title = v.seoTitle ?? `${name} for sale in ${v.location}`;
  const description =
    v.seoDescription ??
    `${name}${v.kmDriven ? `, ${v.kmDriven.toLocaleString("en-IN")} km` : ""}${v.price ? `, ${formatPrice(v.price)}` : ""}. Pre-owned at Good Choice Cars, ${v.location}. Enquire on WhatsApp, book a test drive or request a callback.`;
  const image = v.images[0]?.url ?? "/images/detail.webp";
  return {
    title,
    description,
    alternates: { canonical: `/cars/${v.slug}` },
    openGraph: { title, description, url: `/cars/${v.slug}`, images: [{ url: image, alt: name }] },
    ...(v.status === "SOLD" ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function VehiclePage({ params }: Props) {
  const v = await getVehicleBySlug((await params).slug);
  if (!v) notFound();
  const [similar, { business: b }] = await Promise.all([similarVehicles(v), getSettings()]);

  const name = vehicleName(v);
  const path = `/cars/${v.slug}`;
  const wa = waLink(vehicleEnquiryMessage(name, absoluteUrl(path)), b.whatsapp);
  const sold = v.status === "SOLD";
  const priceRevised = v.previousPrice != null && v.price != null && v.price < v.previousPrice;
  const trust = trustItems(v);
  const featuresByGroup = Object.entries(
    v.features.reduce<Record<string, string[]>>((acc, f) => ((acc[f.group] ??= []).push(f.label), acc), {}),
  );

  return (
    <>
      <TrackRecentlyViewed id={v.id} />
      <JsonLd data={[carJsonLd(v), breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Cars", path: "/cars" }, { name, path }])]} />

      <div className="container-site pt-28 sm:pt-32">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2 text-[0.7rem] tracking-[0.16em] text-mist uppercase">
            <li><Link href="/" className="hover:text-white">Home</Link></li>
            <li className="text-white/20">/</li>
            <li><Link href="/cars" className="hover:text-white">Cars</Link></li>
            <li className="text-white/20">/</li>
            <li aria-current="page" className="text-white/80">{v.make} {v.model}</li>
          </ol>
        </nav>
      </div>

      <article className="container-site pt-8 pb-24">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_25rem] xl:gap-16">
          {/* Left: gallery and content */}
          <div className="min-w-0">
            {v.images.length ? (
              <Gallery images={v.images} name={name} />
            ) : (
              <div className="relative aspect-[16/10] overflow-hidden ring-1 ring-line">
                <VehicleArt id={v.id} body={v.bodyType} make={v.make} model={v.model} variant={v.variant} className="h-full w-full" />
              </div>
            )}

            {v.isSample && (
              <p className="mt-6 border-l-2 border-gold/60 bg-gold/[0.04] px-5 py-4 text-sm leading-relaxed text-white/75">
                This listing is being finalised. The photograph shown is a representative image of this model, not the actual car. Real photographs, full specifications and the price will be published once our team has verified them. Message us for the latest details on this car.
              </p>
            )}

            {/* Mobile title block */}
            <header className="mt-10 lg:hidden">
              <TitleBlock v={v} name={name} />
            </header>

            {v.description && (
              <section className="mt-14" aria-labelledby="about-car">
                <p className="eyebrow" id="about-car">About this car</p>
                <p className="mt-6 max-w-3xl font-serif text-[1.6rem] leading-[1.45] text-white/88">{v.description}</p>
                {v.highlights.length > 0 && (
                  <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                    {v.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-3 text-white/80"><span className="mt-3 h-px w-4 shrink-0 bg-gold" />{h}</li>
                    ))}
                  </ul>
                )}
              </section>
            )}

            <section className="mt-16" aria-labelledby="specs">
              <p className="eyebrow" id="specs">Specifications</p>
              <dl className="mt-6 grid border-t border-line sm:grid-cols-2 sm:gap-x-12">
                {specRows(v).map((r) => (
                  <div key={r.label} className="flex items-baseline justify-between gap-6 border-b border-line py-4">
                    <dt className="text-sm text-mist">{r.label}</dt>
                    <dd className={cn("text-right tabular", r.value ? "text-white" : "text-sm text-white/35")}>{r.value ?? "On request"}</dd>
                  </div>
                ))}
              </dl>
            </section>

            {featuresByGroup.length > 0 && (
              <section className="mt-16" aria-labelledby="features">
                <p className="eyebrow" id="features">Features</p>
                <div className="mt-6 grid gap-10 sm:grid-cols-2">
                  {featuresByGroup.map(([g, list]) => (
                    <div key={g}>
                      <h3 className="text-sm font-medium tracking-[0.12em] text-white/90 uppercase">{g}</h3>
                      <ul className="mt-4 space-y-2 text-white/75">{list.map((l) => <li key={l}>{l}</li>)}</ul>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section className="mt-16" aria-labelledby="trust">
              <p className="eyebrow" id="trust">Documentation &amp; disclosures</p>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-mist">
                We only show what has actually been recorded for this car. Anything marked “on request” has not yet been published — ask us and we’ll share what we have.
              </p>
              <ul className="mt-8 border-t border-line">
                {trust.map((t) => (
                  <li key={t.label} className="grid gap-2 border-b border-line py-5 sm:grid-cols-[12rem_1fr] sm:gap-8">
                    <span className="flex items-center gap-3 text-sm text-white">
                      <span className={cn("h-1.5 w-1.5 rounded-full", t.state === "documented" ? "bg-gold" : "bg-white/20")} aria-hidden />
                      {t.label}
                    </span>
                    <span className={cn("text-sm leading-relaxed", t.state === "documented" ? "text-white/80" : "text-mist")}>
                      {t.detail}
                      {t.href && <> <a href={t.href} target="_blank" rel="noopener noreferrer" className="text-gold underline-offset-4 hover:underline">View report</a></>}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            {v.videos.length > 0 && (
              <section className="mt-16" aria-labelledby="videos">
                <p className="eyebrow" id="videos">Walkaround</p>
                <div className="mt-6 grid gap-6">
                  {v.videos.map((vid) => {
                    const yt = youtubeId(vid.url);
                    return yt ? (
                      <div key={vid.id} className="relative aspect-video">
                        <iframe src={`https://www.youtube-nocookie.com/embed/${yt}`} title={vid.title ?? `${name} walkaround`} loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="absolute inset-0 h-full w-full" />
                      </div>
                    ) : (
                      <video key={vid.id} src={vid.url} controls preload="none" className="w-full" aria-label={vid.title ?? `${name} walkaround`} />
                    );
                  })}
                </div>
              </section>
            )}
          </div>

          {/* Right: sticky purchase column */}
          <aside className="lg:sticky lg:top-28 lg:self-start" aria-label="Enquire about this car">
            <div className="hidden lg:block">
              <TitleBlock v={v} name={name} />
            </div>
            <div className="mt-8 border-y border-line py-6">
              <p className="text-[0.62rem] tracking-[0.24em] text-mist uppercase">{sold ? "Sold" : "Asking price"}</p>
              <p className={cn("mt-2 font-display font-light text-white tabular", v.price != null ? "text-4xl" : "text-2xl")}>{sold ? `Sold${v.soldAt ? ` · ${formatDate(v.soldAt, { month: "short", year: "numeric" })}` : ""}` : formatPrice(v.price)}</p>
              <div className="mt-3 flex flex-wrap gap-3 text-xs text-mist">
                {priceRevised && <span className="text-gold">Price revised from {formatPrice(v.previousPrice)}</span>}
                {v.negotiable === true && <span>Open to discussion</span>}
              </div>
            </div>

            {!sold && (
              <div className="mt-6 grid gap-3">
                <a href={wa} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-3 bg-gold py-4 text-[0.72rem] font-semibold tracking-[0.22em] text-obsidian uppercase transition-colors duration-500 hover:bg-gold-soft">
                  <IconWhatsApp className="h-4 w-4" /> Enquire on WhatsApp
                </a>
                <a href={telLink(b.phone)} className="flex items-center justify-center gap-3 border border-white/20 py-4 text-[0.72rem] font-semibold tracking-[0.22em] text-white uppercase transition-colors duration-500 hover:border-gold hover:text-gold">
                  <IconPhone className="h-4 w-4" /> Call {b.phoneDisplay}
                </a>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-[0.78rem]">
              <FavouriteButton id={v.id} withLabel />
              <CompareButton id={v.id} withLabel />
              <ShareButton title={name} url={path} />
              <a href={`${path}/brochure`} target="_blank" rel="noopener" className="inline-flex items-center gap-2 text-white/70 hover:text-white"><IconPrint className="h-[18px] w-[18px]" /> Brochure (PDF)</a>
              <a href={waLink(`${name}\n${absoluteUrl(path)}`, "")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-white/70 hover:text-white" aria-label="Share on WhatsApp"><IconWhatsApp className="h-[18px] w-[18px]" /> Send</a>
            </div>

            <div className="mt-8">
              <ActionPanel vehicleId={v.id} vehicleLabel={name} disabled={sold} />
            </div>
            <p className="mt-4 text-xs leading-relaxed text-mist">Stock ID {v.stockCode} · {b.address.line2}, {b.address.city} · {b.hours.summary}</p>
          </aside>
        </div>

        {similar.length > 0 && (
          <section className="mt-28 border-t border-line pt-16" aria-labelledby="similar">
            <div className="flex items-end justify-between">
              <h2 id="similar" className="text-3xl font-light">You may also consider</h2>
              <Link href="/cars" className="link-underline text-[0.7rem] font-semibold tracking-[0.22em] text-gold uppercase">All cars</Link>
            </div>
            <div className="mt-10"><InventoryGrid items={similar} /></div>
          </section>
        )}
      </article>
    </>
  );
}

function TitleBlock({ v, name }: { v: Awaited<ReturnType<typeof getVehicleBySlug>> & object; name: string }) {
  return (
    <>
      <div className="flex items-center gap-3">
        <p className="eyebrow">{v.make}</p>
        {v.status !== "AVAILABLE" && <span className={cn("px-2 py-0.5 text-[0.58rem] font-semibold tracking-[0.2em] uppercase", v.status === "RESERVED" || v.status === "SOLD" ? "bg-burgundy text-white" : "bg-white/90 text-obsidian")}>{STATUS_LABELS[v.status]}</span>}
      </div>
      <h1 className="mt-3 text-4xl leading-[1.05] font-light sm:text-5xl">
        {v.model}
        {v.variant && <span className="block font-serif text-3xl text-white/60 italic sm:text-4xl">{v.variant}</span>}
      </h1>
      <p className="sr-only">{name}</p>
      <p className="mt-4 text-sm text-mist tabular">{[v.manufacturingYear, v.location].filter(Boolean).join(" · ")}</p>
    </>
  );
}
