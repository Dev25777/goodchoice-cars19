import "server-only";
import { cache } from "react";
import type { Prisma } from "@/generated/prisma/client";
import { prisma, withFallback, dbAvailable } from "@/lib/db";
import { SAMPLE_VEHICLES } from "@/data/sample-vehicles";
import { AUTOMATIC_TYPES, PUBLIC_STATUSES, type Body, type Fuel, type Gearbox, type ImgCat, type VStatus } from "@/lib/labels";
import { BUDGET_CEILING, COLLECTIONS, RECENT_DAYS, collectionPredicate, filterInMemory, sortInMemory, type CollectionKey, type VehicleFilters } from "@/lib/filters";
import type { PublicVehicle, VehicleCardData } from "@/lib/types";

export const PAGE_SIZE = 12;

const publicInclude = {
  images: { orderBy: [{ isCover: "desc" }, { sortOrder: "asc" }] },
  videos: { orderBy: { sortOrder: "asc" } },
  features: true,
  inspections: { where: { completed: true, isPublic: true }, orderBy: { inspectedAt: "desc" }, take: 1 },
  documents: { where: { isPublic: true } },
} satisfies Prisma.VehicleInclude;

type DbVehicle = Prisma.VehicleGetPayload<{ include: typeof publicInclude }>;

const iso = (d: Date | null | undefined) => (d ? d.toISOString() : null);

/** Map a database row to the public shape. registrationNumber is intentionally dropped. */
export function toPublic(v: DbVehicle): PublicVehicle {
  const insp = v.inspections[0];
  return {
    id: v.id, stockCode: v.stockCode, slug: v.slug, make: v.make, model: v.model, variant: v.variant,
    manufacturingYear: v.manufacturingYear, registrationYear: v.registrationYear, registrationState: v.registrationState,
    kmDriven: v.kmDriven, fuelType: v.fuelType as Fuel | null, transmission: v.transmission as Gearbox | null, engineCc: v.engineCc,
    bodyType: v.bodyType as Body | null, exteriorColour: v.exteriorColour, interiorColour: v.interiorColour, ownerCount: v.ownerCount,
    insuranceValidTill: iso(v.insuranceValidTill), insuranceType: v.insuranceType, registrationValidTill: iso(v.registrationValidTill),
    serviceHistory: v.serviceHistory, accidentDeclaration: v.accidentDeclaration, condition: v.condition, knownDefects: v.knownDefects,
    price: v.price, previousPrice: v.previousPrice, negotiable: v.negotiable, location: v.location, status: v.status as VStatus,
    isFeatured: v.isFeatured, isLuxury: v.isLuxury, isSample: v.isSample, rcVerified: v.rcVerified, rcVerifiedAt: iso(v.rcVerifiedAt),
    description: v.description, highlights: v.highlights, seoTitle: v.seoTitle, seoDescription: v.seoDescription,
    publishedAt: iso(v.publishedAt), createdAt: v.createdAt.toISOString(), soldAt: iso(v.soldAt),
    images: v.images.map((i) => ({ id: i.id, url: i.url, alt: i.alt, category: i.category as ImgCat, isCover: i.isCover })),
    videos: v.videos.map((x) => ({ id: x.id, url: x.url, title: x.title, provider: x.provider })),
    features: v.features.map((f) => ({ group: f.group, label: f.label })),
    inspection: insp ? { inspectedAt: iso(insp.inspectedAt), inspectorName: insp.inspectorName, summary: insp.summary, reportUrl: insp.reportUrl } : null,
    documents: v.documents.map((d) => ({ type: d.type, title: d.title, url: d.url, verified: d.verified, verifiedAt: iso(d.verifiedAt) })),
  };
}

export function toCard(v: PublicVehicle): VehicleCardData {
  return {
    id: v.id, slug: v.slug, stockCode: v.stockCode, make: v.make, model: v.model, variant: v.variant,
    manufacturingYear: v.manufacturingYear, kmDriven: v.kmDriven, fuelType: v.fuelType, transmission: v.transmission,
    ownerCount: v.ownerCount, price: v.price, previousPrice: v.previousPrice, status: v.status, bodyType: v.bodyType,
    isSample: v.isSample, isLuxury: v.isLuxury, createdAt: v.createdAt, cover: v.images[0] ?? null,
  };
}

/** Fallback inventory built from the sample list (used without a database). */
export function sampleInventory(): PublicVehicle[] {
  const now = Date.now();
  return SAMPLE_VEHICLES.map((s, i) => ({
    id: `sample-${i + 1}`, stockCode: s.stockCode, slug: s.slug, make: s.make, model: s.model, variant: s.variant,
    manufacturingYear: s.manufacturingYear, registrationYear: null, registrationState: null, kmDriven: null,
    fuelType: s.fuelType, transmission: s.transmission, engineCc: null, bodyType: s.bodyType, exteriorColour: null,
    interiorColour: null, ownerCount: s.ownerCount, insuranceValidTill: null, insuranceType: null, registrationValidTill: null,
    serviceHistory: null, accidentDeclaration: null, condition: null, knownDefects: null, price: s.price, previousPrice: null,
    negotiable: null, location: "Belagavi", status: "AVAILABLE", isFeatured: s.isFeatured, isLuxury: false, isSample: true,
    rcVerified: false, rcVerifiedAt: null, description: s.description, highlights: [], seoTitle: null, seoDescription: null,
    publishedAt: new Date(now - s.daysAgo * 86_400_000).toISOString(), createdAt: new Date(now - s.daysAgo * 86_400_000).toISOString(),
    soldAt: null, images: [{ id: `sample-img-${i + 1}`, url: `/images/cars/${s.slug}.webp`, alt: `${s.make} ${s.model} (representative image)`, category: "EXTERIOR", isCover: true }], videos: [], features: [], inspection: null, documents: [],
  }));
}

const publicBase = (statuses: VStatus[] = PUBLIC_STATUSES): Prisma.VehicleWhereInput => ({
  isPublished: true,
  deletedAt: null,
  status: { in: statuses },
});

function collectionWhere(key: CollectionKey): Prisma.VehicleWhereInput {
  switch (key) {
    case "luxury": return { isLuxury: true };
    case "suv": return { bodyType: { in: ["SUV", "COMPACT_SUV"] } };
    case "sedan": return { bodyType: "SEDAN" };
    case "hatchback": return { bodyType: "HATCHBACK" };
    case "family": return { bodyType: { in: ["SUV", "MUV", "SEDAN"] } };
    case "automatic": return { transmission: { in: AUTOMATIC_TYPES } };
    case "budget": return { price: { lte: BUDGET_CEILING } };
    case "recent": return { createdAt: { gte: new Date(Date.now() - RECENT_DAYS * 86_400_000) } };
  }
}

function buildWhere(f: VehicleFilters): Prisma.VehicleWhereInput {
  const and: Prisma.VehicleWhereInput[] = [publicBase(f.status?.length ? f.status : PUBLIC_STATUSES)];
  const ci = { mode: "insensitive" as const };
  if (f.q) and.push({ OR: [{ make: { contains: f.q, ...ci } }, { model: { contains: f.q, ...ci } }, { variant: { contains: f.q, ...ci } }] });
  if (f.make) and.push({ make: { equals: f.make, ...ci } });
  if (f.model) and.push({ model: { equals: f.model, ...ci } });
  if (f.minPrice != null || f.maxPrice != null) and.push({ price: { gte: f.minPrice, lte: f.maxPrice } });
  if (f.minYear != null || f.maxYear != null) and.push({ manufacturingYear: { gte: f.minYear, lte: f.maxYear } });
  if (f.minRegYear != null || f.maxRegYear != null) and.push({ registrationYear: { gte: f.minRegYear, lte: f.maxRegYear } });
  if (f.maxKm != null) and.push({ kmDriven: { lte: f.maxKm } });
  if (f.fuel) and.push({ fuelType: { in: f.fuel } });
  if (f.transmission) and.push({ transmission: { in: f.transmission } });
  if (f.body) and.push({ bodyType: { in: f.body } });
  if (f.maxOwners != null) and.push({ ownerCount: { lte: f.maxOwners } });
  if (f.colour) and.push({ exteriorColour: { contains: f.colour, ...ci } });
  if (f.location) and.push({ location: { equals: f.location, ...ci } });
  if (f.collection) and.push(collectionWhere(f.collection));
  return { AND: and };
}

function buildOrder(sort: VehicleFilters["sort"]): Prisma.VehicleOrderByWithRelationInput[] {
  switch (sort) {
    case "price_asc": return [{ price: { sort: "asc", nulls: "last" } }, { createdAt: "desc" }];
    case "price_desc": return [{ price: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }];
    case "year_desc": return [{ manufacturingYear: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }];
    case "km_asc": return [{ kmDriven: { sort: "asc", nulls: "last" } }, { createdAt: "desc" }];
    default: return [{ createdAt: "desc" }];
  }
}

export async function searchVehicles(f: VehicleFilters): Promise<{ items: VehicleCardData[]; total: number; pages: number }> {
  return withFallback(
    async () => {
      const where = buildWhere(f);
      const [rows, total] = await Promise.all([
        prisma.vehicle.findMany({ where, orderBy: buildOrder(f.sort), include: publicInclude, skip: (f.page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
        prisma.vehicle.count({ where }),
      ]);
      return { items: rows.map((r) => toCard(toPublic(r))), total, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
    },
    () => {
      const all = filterInMemory(sampleInventory(), f);
      return { items: all.slice((f.page - 1) * PAGE_SIZE, f.page * PAGE_SIZE).map(toCard), total: all.length, pages: Math.max(1, Math.ceil(all.length / PAGE_SIZE)) };
    },
    "searchVehicles",
  );
}

export async function listVehicles(opts: { featured?: boolean; collection?: CollectionKey; take?: number; sort?: VehicleFilters["sort"]; sold?: boolean } = {}): Promise<VehicleCardData[]> {
  const sort = opts.sort ?? "recent";
  return withFallback(
    async () => {
      const where: Prisma.VehicleWhereInput = {
        AND: [
          opts.sold ? { isPublished: true, deletedAt: null, status: "SOLD" } : publicBase(),
          opts.featured ? { isFeatured: true } : {},
          opts.collection ? collectionWhere(opts.collection) : {},
        ],
      };
      const rows = await prisma.vehicle.findMany({ where, include: publicInclude, orderBy: opts.sold ? [{ soldAt: "desc" }] : buildOrder(sort), take: opts.take });
      return rows.map((r) => toCard(toPublic(r)));
    },
    () => {
      if (opts.sold) return [];
      let list = sampleInventory();
      if (opts.featured) list = list.filter((v) => v.isFeatured);
      if (opts.collection) list = list.filter(collectionPredicate(opts.collection));
      return sortInMemory(list, sort).slice(0, opts.take).map(toCard);
    },
    "listVehicles",
  );
}

/** Count of available vehicles per collection — collections with zero vehicles are hidden. */
export async function collectionCounts(): Promise<{ key: CollectionKey; count: number }[]> {
  const keys = Object.keys(COLLECTIONS) as CollectionKey[];
  return withFallback(
    async () => Promise.all(keys.map(async (key) => ({ key, count: await prisma.vehicle.count({ where: { AND: [publicBase(), collectionWhere(key)] } }) }))),
    () => keys.map((key) => ({ key, count: sampleInventory().filter(collectionPredicate(key)).length })),
    "collectionCounts",
  );
}

export const getVehicleBySlug = cache(async (slug: string): Promise<PublicVehicle | null> => {
  return withFallback(
    async () => {
      const row = await prisma.vehicle.findFirst({ where: { slug, isPublished: true, deletedAt: null }, include: publicInclude });
      return row ? toPublic(row) : null;
    },
    () => sampleInventory().find((v) => v.slug === slug) ?? null,
    "getVehicleBySlug",
  );
});

export async function getVehiclesByIds(ids: string[]): Promise<PublicVehicle[]> {
  const clean = ids.filter((x) => /^[a-z0-9-]{1,40}$/i.test(x)).slice(0, 12);
  if (!clean.length) return [];
  return withFallback(
    async () => {
      const rows = await prisma.vehicle.findMany({ where: { id: { in: clean }, isPublished: true, deletedAt: null }, include: publicInclude });
      return clean.map((id) => rows.find((r) => r.id === id)).filter(Boolean).map((r) => toPublic(r!));
    },
    () => clean.map((id) => sampleInventory().find((v) => v.id === id)).filter((v): v is PublicVehicle => !!v),
    "getVehiclesByIds",
  );
}

export async function similarVehicles(v: PublicVehicle, take = 3): Promise<VehicleCardData[]> {
  return withFallback(
    async () => {
      const rows = await prisma.vehicle.findMany({
        where: { AND: [publicBase(["AVAILABLE", "COMING_SOON"]), { id: { not: v.id } }, { OR: [{ bodyType: v.bodyType ?? undefined }, { make: v.make }] }] },
        include: publicInclude, orderBy: { createdAt: "desc" }, take,
      });
      return rows.map((r) => toCard(toPublic(r)));
    },
    () => sampleInventory().filter((x) => x.id !== v.id && (x.bodyType === v.bodyType || x.make === v.make)).slice(0, take).map(toCard),
    "similarVehicles",
  );
}

export type Facets = { makes: { make: string; models: string[] }[]; years: number[]; locations: string[]; colours: string[] };

export async function inventoryFacets(): Promise<Facets> {
  const build = (rows: { make: string; model: string; manufacturingYear: number | null; location: string; exteriorColour: string | null }[]) => {
    const byMake = new Map<string, Set<string>>();
    for (const r of rows) byMake.set(r.make, (byMake.get(r.make) ?? new Set()).add(r.model));
    return {
      makes: [...byMake.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([make, models]) => ({ make, models: [...models].sort() })),
      years: [...new Set(rows.map((r) => r.manufacturingYear).filter((y): y is number => y != null))].sort((a, b) => b - a),
      locations: [...new Set(rows.map((r) => r.location))].sort(),
      colours: [...new Set(rows.map((r) => r.exteriorColour?.trim()).filter((c): c is string => !!c))].sort(),
    };
  };
  return withFallback(
    async () => build(await prisma.vehicle.findMany({ where: publicBase(), select: { make: true, model: true, manufacturingYear: true, location: true, exteriorColour: true } })),
    () => build(sampleInventory()),
    "inventoryFacets",
  );
}

export async function allVehicleSlugs(): Promise<{ slug: string; updatedAt: Date }[]> {
  return withFallback(
    () => prisma.vehicle.findMany({ where: { isPublished: true, deletedAt: null }, select: { slug: true, updatedAt: true } }),
    () => sampleInventory().map((v) => ({ slug: v.slug, updatedAt: new Date(v.createdAt) })),
    "allVehicleSlugs",
  );
}

/** Fire-and-forget view counter. */
export async function recordView(id: string) {
  if (!dbAvailable() || id.startsWith("sample-")) return;
  try {
    await prisma.vehicle.update({ where: { id }, data: { viewCount: { increment: 1 } } });
  } catch {
    /* non-critical */
  }
}
