import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { inventoryFacets, searchVehicles } from "@/lib/data/vehicles";
import { COLLECTIONS, SORTS, activeFilterCount, filtersToQuery, parseFilters, type VehicleFilters } from "@/lib/filters";
import { BODY_LABELS, FUEL_LABELS, STATUS_LABELS, TRANSMISSION_LABELS } from "@/lib/labels";
import { formatPriceCompact } from "@/lib/utils";
import { PageHero } from "@/components/site/page-hero";
import { FilterPanel, SortSelect } from "@/components/inventory/filter-panel";
import { InventoryGrid } from "@/components/inventory/inventory-grid";
import { RecentlyViewed } from "@/components/inventory/recently-viewed";
import { IconClose } from "@/components/ui/icons";
import { waLink, WA_MESSAGES } from "@/lib/whatsapp";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const f = parseFilters(await searchParams);
  const parts = [f.make, f.model, f.collection && COLLECTIONS[f.collection].label].filter(Boolean);
  const title = parts.length ? `${parts.join(" ")} — Used Cars in Belagavi` : "Used Cars in Belagavi — Explore Our Inventory";
  const filtered = activeFilterCount(f) > 0 || f.sort !== "recent" || f.page > 1;
  return {
    title,
    description: "Browse pre-owned cars for sale in Belagavi. Filter by brand, budget, fuel, transmission, body type and more. Hatchbacks, sedans and SUVs from Good Choice Cars.",
    // Filtered permutations canonicalise to the main listing to avoid thin duplicates.
    alternates: { canonical: "/cars" },
    ...(filtered ? { robots: { index: false, follow: true } } : {}),
  };
}

function chipsFor(f: VehicleFilters): { label: string; without: Partial<VehicleFilters> }[] {
  const out: { label: string; without: Partial<VehicleFilters> }[] = [];
  const minus = (k: keyof VehicleFilters, v?: string) => {
    const copy: Partial<VehicleFilters> = { ...f, page: 1 };
    if (v && Array.isArray(copy[k])) (copy as Record<string, unknown>)[k] = (copy[k] as string[]).filter((x) => x !== v);
    else delete copy[k];
    return copy;
  };
  if (f.q) out.push({ label: `“${f.q}”`, without: minus("q") });
  if (f.make) out.push({ label: f.make, without: { ...minus("make"), model: undefined } });
  if (f.model) out.push({ label: f.model, without: minus("model") });
  if (f.minPrice != null) out.push({ label: `From ${formatPriceCompact(f.minPrice)}`, without: minus("minPrice") });
  if (f.maxPrice != null) out.push({ label: `Up to ${formatPriceCompact(f.maxPrice)}`, without: minus("maxPrice") });
  if (f.minYear) out.push({ label: `From ${f.minYear}`, without: minus("minYear") });
  if (f.maxYear) out.push({ label: `Until ${f.maxYear}`, without: minus("maxYear") });
  if (f.minRegYear) out.push({ label: `Reg. from ${f.minRegYear}`, without: minus("minRegYear") });
  if (f.maxRegYear) out.push({ label: `Reg. until ${f.maxRegYear}`, without: minus("maxRegYear") });
  if (f.maxKm) out.push({ label: `≤ ${f.maxKm.toLocaleString("en-IN")} km`, without: minus("maxKm") });
  f.fuel?.forEach((x) => out.push({ label: FUEL_LABELS[x], without: minus("fuel", x) }));
  f.transmission?.forEach((x) => out.push({ label: TRANSMISSION_LABELS[x], without: minus("transmission", x) }));
  f.body?.forEach((x) => out.push({ label: BODY_LABELS[x], without: minus("body", x) }));
  if (f.maxOwners != null) out.push({ label: f.maxOwners === 1 ? "First owner" : `≤ ${f.maxOwners} owners`, without: minus("maxOwners") });
  if (f.colour) out.push({ label: f.colour, without: minus("colour") });
  if (f.location) out.push({ label: f.location, without: minus("location") });
  f.status?.forEach((x) => out.push({ label: STATUS_LABELS[x], without: minus("status", x) }));
  if (f.collection) out.push({ label: COLLECTIONS[f.collection].label, without: minus("collection") });
  return out;
}

export default async function CarsPage({ searchParams }: Props) {
  const f = parseFilters(await searchParams);
  const [{ items, total, pages }, facets] = await Promise.all([searchVehicles(f), inventoryFacets()]);
  const chips = chipsFor(f);
  const heading = f.collection ? COLLECTIONS[f.collection].label : "Explore our cars";

  return (
    <>
      <PageHero
        eyebrow="Inventory"
        title={heading}
        intro="Every listing shows exactly what we know about the car. Where a detail isn’t listed yet, ask — we’ll tell you, or tell you we don’t know."
        crumbs={[{ name: "Cars", path: "/cars" }]}
      />
      <section className="container-site py-14">
        <div className="grid gap-12 lg:grid-cols-[17rem_1fr] xl:gap-16">
          <Suspense>
            <FilterPanel facets={facets} total={total} />
          </Suspense>
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
              <p className="text-sm text-mist" aria-live="polite">
                <span className="text-white tabular">{total}</span> {total === 1 ? "car" : "cars"} {chips.length ? "match your filters" : "in the showroom"}
              </p>
              <Suspense fallback={<span className="text-sm text-mist">{SORTS[f.sort]}</span>}>
                <SortSelect />
              </Suspense>
            </div>
            {chips.length > 0 && (
              <ul className="flex flex-wrap items-center gap-2 pt-5" aria-label="Active filters">
                {chips.map((c) => (
                  <li key={c.label}>
                    <Link href={`/cars${filtersToQuery(c.without)}`} scroll={false} className="inline-flex items-center gap-2 border border-gold/40 bg-gold/5 px-3 py-1.5 text-xs text-gold-soft hover:border-gold">
                      {c.label} <IconClose className="h-3 w-3" /><span className="sr-only">Remove filter</span>
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/cars" scroll={false} className="ml-2 text-xs tracking-[0.16em] text-mist uppercase underline-offset-4 hover:text-white hover:underline">Clear all</Link>
                </li>
              </ul>
            )}
            <div className="mt-8">
              <InventoryGrid
                items={items}
                cols={2}
                empty={
                  <>
                    <p className="font-display text-2xl font-light text-white">No cars match these filters right now.</p>
                    <p className="mx-auto mt-4 max-w-md text-mist">Our stock changes every week. Tell us what you’re looking for and we’ll let you know when it arrives.</p>
                    <div className="mt-8 flex flex-wrap justify-center gap-6 text-[0.72rem] font-semibold tracking-[0.2em] uppercase">
                      <Link href="/cars" className="link-underline text-gold">Clear filters</Link>
                      <a href={waLink(WA_MESSAGES.general)} target="_blank" rel="noopener noreferrer" className="link-underline text-white">Ask on WhatsApp</a>
                    </div>
                  </>
                }
              />
            </div>
            {pages > 1 && (
              <nav aria-label="Pagination" className="mt-14 flex items-center justify-center gap-2">
                {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                  <Link
                    key={p}
                    href={`/cars${filtersToQuery({ ...f, page: p })}`}
                    aria-current={p === f.page ? "page" : undefined}
                    className={p === f.page ? "flex h-11 w-11 items-center justify-center bg-gold text-sm text-obsidian" : "flex h-11 w-11 items-center justify-center border border-line text-sm text-white/70 hover:border-gold"}
                  >
                    {p}
                  </Link>
                ))}
              </nav>
            )}
            <RecentlyViewed />
          </div>
        </div>
      </section>
    </>
  );
}
