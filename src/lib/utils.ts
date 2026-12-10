import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** ₹4,69,000 — Indian digit grouping. */
export function formatPrice(price: number | null | undefined): string {
  if (price == null) return "Price on request";
  return `₹${inr.format(price)}`;
}

/** ₹4.69 L / ₹1.2 Cr — compact form for cards and chips. */
export function formatPriceCompact(price: number | null | undefined): string {
  if (price == null) return "On request";
  if (price >= 1_00_00_000) return `₹${(price / 1_00_00_000).toFixed(2).replace(/\.?0+$/, "")} Cr`;
  if (price >= 1_00_000) return `₹${(price / 1_00_000).toFixed(2).replace(/\.?0+$/, "")} L`;
  return `₹${inr.format(price)}`;
}

export function formatKm(km: number | null | undefined): string | null {
  if (km == null) return null;
  return `${inr.format(km)} km`;
}

export function formatNumber(n: number): string {
  return inr.format(n);
}

export function ordinalOwner(n: number | null | undefined): string | null {
  if (n == null) return null;
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]} owner`;
}

export function formatDate(d: Date | string | null | undefined, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) {
  if (!d) return null;
  return new Intl.DateTimeFormat("en-IN", { ...opts, timeZone: "Asia/Kolkata" }).format(new Date(d));
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 96);
}

export function titleCase(s: string) {
  return s.toLowerCase().replace(/(^|[\s_-])(\w)/g, (_, p, c: string) => (p === "_" ? " " : p) + c.toUpperCase());
}

export function yearsSince(year: number) {
  return new Date().getFullYear() - year;
}
