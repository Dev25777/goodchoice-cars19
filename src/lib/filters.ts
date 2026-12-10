import { AUTOMATIC_TYPES, BODY_LABELS, FUEL_LABELS, TRANSMISSION_LABELS, type Body, type Fuel, type Gearbox, type VStatus, STATUS_LABELS } from "./labels";
import type { PublicVehicle } from "./types";

export const SORTS = {
  recent: "Recently added",
  price_asc: "Price: low to high",
  price_desc: "Price: high to low",
  year_desc: "Newest model year",
  km_asc: "Lowest kilometres",
} as const;
export type SortKey = keyof typeof SORTS;

export const COLLECTIONS = {
  luxury: { label: "Luxury Cars", blurb: "Prestige marques and flagship trims." },
  suv: { label: "SUV Collection", blurb: "Command of the road, room for everything." },
  sedan: { label: "Sedan Collection", blurb: "Composed, quiet, long-distance ready." },
  hatchback: { label: "Hatchback Collection", blurb: "Nimble, efficient, made for the city." },
  family: { label: "Family Cars", blurb: "Space, comfort and an easy boot." },
  automatic: { label: "Automatic Cars", blurb: "Effortless in Belagavi traffic." },
  budget: { label: "Budget-Friendly", blurb: "Listed under ₹5 lakh." },
  recent: { label: "Recently Added", blurb: "New to the showroom this month." },
} as const;
export type CollectionKey = keyof typeof COLLECTIONS;
export const BUDGET_CEILING = 5_00_000;
export const RECENT_DAYS = 30;

export const BUDGETS = [
  { value: "0-300000", label: "Under ₹3 lakh" },
  { value: "300000-500000", label: "₹3 – 5 lakh" },
  { value: "500000-800000", label: "₹5 – 8 lakh" },
  { value: "800000-1200000", label: "₹8 – 12 lakh" },
  { value: "1200000-2000000", label: "₹12 – 20 lakh" },
  { value: "2000000-", label: "Above ₹20 lakh" },
];

export type VehicleFilters = {
  q?: string;
  make?: string;
  model?: string;
  minPrice?: number;
  maxPrice?: number;
  minYear?: number;
  maxYear?: number;
  minRegYear?: number;
  maxRegYear?: number;
  maxKm?: number;
  fuel?: Fuel[];
  transmission?: Gearbox[];
  body?: Body[];
  maxOwners?: number;
  colour?: string;
  location?: string;
  status?: VStatus[];
  collection?: CollectionKey;
  sort: SortKey;
  page: number;
};

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || undefined;
const num = (v: string | string[] | undefined) => {
  const s = one(v);
  if (!s) return undefined;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : undefined;
};
function list<T extends string>(v: string | string[] | undefined, allowed: Record<T, unknown>): T[] | undefined {
  const s = one(v);
  if (!s) return undefined;
  const out = s.split(",").map((x) => x.trim().toUpperCase()).filter((x): x is T => x in allowed);
  return out.length ? out : undefined;
}

/** Parse URL search params into a validated filter object. Unknown values are dropped silently. */
export function parseFilters(sp: SP): VehicleFilters {
  const budget = one(sp.budget);
  let minPrice = num(sp.minPrice);
  let maxPrice = num(sp.maxPrice);
  if (budget && /^\d*-\d*$/.test(budget)) {
    const [a, b] = budget.split("-");
    if (a) minPrice = Number(a);
    if (b) maxPrice = Number(b);
  }
  const sort = one(sp.sort);
  const collection = one(sp.collection);
  return {
    q: one(sp.q)?.slice(0, 80),
    make: one(sp.make)?.slice(0, 60),
    model: one(sp.model)?.slice(0, 60),
    minPrice,
    maxPrice,
    minYear: num(sp.minYear),
    maxYear: num(sp.maxYear),
    minRegYear: num(sp.minRegYear),
    maxRegYear: num(sp.maxRegYear),
    maxKm: num(sp.maxKm),
    fuel: list<Fuel>(sp.fuel, FUEL_LABELS),
    transmission: list<Gearbox>(sp.transmission, TRANSMISSION_LABELS),
    body: list<Body>(sp.body, BODY_LABELS),
    maxOwners: num(sp.owners),
    colour: one(sp.colour)?.slice(0, 40),
    location: one(sp.location)?.slice(0, 60),
    status: list<VStatus>(sp.status, STATUS_LABELS)?.filter((s) => s !== "SOLD"),
    collection: collection && collection in COLLECTIONS ? (collection as CollectionKey) : undefined,
    sort: sort && sort in SORTS ? (sort as SortKey) : "recent",
    page: Math.max(1, num(sp.page) ?? 1),
  };
}

export function activeFilterCount(f: VehicleFilters) {
  const { sort: _s, page: _p, ...rest } = f;
  void _s; void _p;
  return Object.values(rest).filter((v) => v !== undefined && !(Array.isArray(v) && v.length === 0)).length;
}

export function collectionPredicate(key: CollectionKey): (v: Pick<PublicVehicle, "isLuxury" | "bodyType" | "transmission" | "price" | "createdAt">) => boolean {
  const now = Date.now();
  switch (key) {
    case "luxury": return (v) => v.isLuxury;
    case "suv": return (v) => v.bodyType === "SUV" || v.bodyType === "COMPACT_SUV";
    case "sedan": return (v) => v.bodyType === "SEDAN";
    case "hatchback": return (v) => v.bodyType === "HATCHBACK";
    case "family": return (v) => v.bodyType === "SUV" || v.bodyType === "MUV" || v.bodyType === "SEDAN";
    case "automatic": return (v) => !!v.transmission && AUTOMATIC_TYPES.includes(v.transmission);
    case "budget": return (v) => v.price != null && v.price <= BUDGET_CEILING;
    case "recent": return (v) => now - new Date(v.createdAt).getTime() <= RECENT_DAYS * 86_400_000;
  }
}

/** In-memory filter used for fallback content; mirrors the Prisma query in data/vehicles.ts. */
export function filterInMemory(list: PublicVehicle[], f: VehicleFilters): PublicVehicle[] {
  const q = f.q?.toLowerCase();
  const out = list.filter((v) => {
    if (q && !`${v.make} ${v.model} ${v.variant ?? ""}`.toLowerCase().includes(q)) return false;
    if (f.make && v.make.toLowerCase() !== f.make.toLowerCase()) return false;
    if (f.model && v.model.toLowerCase() !== f.model.toLowerCase()) return false;
    if (f.minPrice != null && (v.price == null || v.price < f.minPrice)) return false;
    if (f.maxPrice != null && (v.price == null || v.price > f.maxPrice)) return false;
    if (f.minYear != null && (v.manufacturingYear == null || v.manufacturingYear < f.minYear)) return false;
    if (f.maxYear != null && (v.manufacturingYear == null || v.manufacturingYear > f.maxYear)) return false;
    if (f.minRegYear != null && (v.registrationYear == null || v.registrationYear < f.minRegYear)) return false;
    if (f.maxRegYear != null && (v.registrationYear == null || v.registrationYear > f.maxRegYear)) return false;
    if (f.maxKm != null && (v.kmDriven == null || v.kmDriven > f.maxKm)) return false;
    if (f.fuel && (!v.fuelType || !f.fuel.includes(v.fuelType))) return false;
    if (f.transmission && (!v.transmission || !f.transmission.includes(v.transmission))) return false;
    if (f.body && (!v.bodyType || !f.body.includes(v.bodyType))) return false;
    if (f.maxOwners != null && (v.ownerCount == null || v.ownerCount > f.maxOwners)) return false;
    if (f.colour && !(v.exteriorColour ?? "").toLowerCase().includes(f.colour.toLowerCase())) return false;
    if (f.location && v.location.toLowerCase() !== f.location.toLowerCase()) return false;
    if (f.status && !f.status.includes(v.status)) return false;
    if (f.collection && !collectionPredicate(f.collection)(v)) return false;
    return true;
  });
  return sortInMemory(out, f.sort);
}

export function sortInMemory<T extends Pick<PublicVehicle, "price" | "manufacturingYear" | "kmDriven" | "createdAt">>(list: T[], sort: SortKey): T[] {
  const nullsLast = (a: number | null, b: number | null, dir: 1 | -1) => (a == null ? 1 : b == null ? -1 : (a - b) * dir);
  const copy = [...list];
  switch (sort) {
    case "price_asc": return copy.sort((a, b) => nullsLast(a.price, b.price, 1));
    case "price_desc": return copy.sort((a, b) => nullsLast(a.price, b.price, -1));
    case "year_desc": return copy.sort((a, b) => nullsLast(a.manufacturingYear, b.manufacturingYear, -1));
    case "km_asc": return copy.sort((a, b) => nullsLast(a.kmDriven, b.kmDriven, 1));
    default: return copy.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  }
}

/** Serialise filters back to a query string (used by the filter UI and pagination). */
export function filtersToQuery(f: Partial<VehicleFilters>): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(f)) {
    if (v == null || v === "" || (Array.isArray(v) && !v.length)) continue;
    if (k === "sort" && v === "recent") continue;
    if (k === "page" && v === 1) continue;
    if (k === "maxOwners") p.set("owners", String(v));
    else p.set(k, Array.isArray(v) ? v.join(",") : String(v));
  }
  const s = p.toString();
  return s ? `?${s}` : "";
}
