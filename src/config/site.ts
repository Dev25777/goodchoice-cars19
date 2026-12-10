/**
 * Business defaults. These values are the fallback used when the database is
 * unreachable (first build, local preview). In production every field here is
 * editable by the owner from Admin → Settings and stored in `website_settings`.
 *
 * Owner must confirm all values before launch (see docs/LAUNCH-CHECKLIST.md).
 */
export const BUSINESS_DEFAULTS = {
  name: "Good Choice Cars",
  legalName: "GOOD CHOICE CARS",
  tagline: "Your Trust. Your Drive. Your Good Choice.",
  foundedYear: 1986,
  address: {
    line1: "Near Aqsa Masjid, Ashok Nagar",
    line2: "Shivaji Nagar",
    city: "Belagavi",
    state: "Karnataka",
    postalCode: "590016",
    country: "IN",
  },
  geo: { lat: 15.8750799, lng: 74.5266436 },
  hours: {
    summary: "Open every day, 9:00 AM – 8:00 PM",
    days: "Monday – Sunday",
    open: "09:00",
    close: "20:00",
  },
  phone: "+918748885246",
  phoneDisplay: "+91 87488 85246",
  whatsapp: "918748885246",
  /** Other numbers seen in public listings. Owner to confirm which to publish. */
  altPhones: ["+918050209048", "+917022230007", "+918767949958", "+919880635910"],
  email: "goodchoicecarssale@gmail.com",
  social: {
    instagram: "https://www.instagram.com/goodchoicecarsale/",
    facebook: "https://www.facebook.com/p/Good-Choice-Cars-Sale-100075998214690",
  },
  reviews: {
    rating: 4.4,
    count: 447,
    source: "Google",
    url: "https://www.google.com/maps/search/?api=1&query=Good+Choice+Cars+Belagavi",
  },
  services: ["Buy", "Sell", "Exchange", "Finance assistance", "Insurance renewal"],
} as const;

export type BusinessSettings = {
  name: string;
  legalName: string;
  tagline: string;
  foundedYear: number;
  address: { line1: string; line2: string; city: string; state: string; postalCode: string; country: string };
  geo: { lat: number; lng: number };
  hours: { summary: string; days: string; open: string; close: string };
  phone: string;
  phoneDisplay: string;
  whatsapp: string;
  altPhones: readonly string[];
  email: string;
  social: { instagram: string; facebook: string };
  reviews: { rating: number; count: number; source: string; url: string };
  services: readonly string[];
};

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.goodchoicecars.in").replace(/\/$/, "");

export const NAV = [
  { href: "/", key: "home", label: "Home" },
  { href: "/cars", key: "buy", label: "Buy Cars" },
  { href: "/sell", key: "sell", label: "Sell Your Car" },
  { href: "/exchange", key: "exchange", label: "Exchange" },
  { href: "/finance", key: "finance", label: "Finance" },
  { href: "/about", key: "about", label: "About Us" },
  { href: "/contact", key: "contact", label: "Contact" },
] as const;

export const FOOTER_LINKS = {
  explore: [
    { href: "/cars", label: "All cars" },
    { href: "/featured", label: "Featured" },
    { href: "/recently-added", label: "Recently added" },
    { href: "/luxury", label: "Luxury collection" },
    { href: "/compare", label: "Compare" },
    { href: "/sold", label: "Sold archive" },
  ],
  services: [
    { href: "/sell", label: "Sell your car" },
    { href: "/exchange", label: "Exchange" },
    { href: "/finance", label: "Car finance" },
    { href: "/insurance", label: "Insurance assistance" },
  ],
  company: [
    { href: "/why-us", label: "Why Good Choice" },
    { href: "/about", label: "About us" },
    { href: "/testimonials", label: "Testimonials" },
    { href: "/blog", label: "Guides" },
    { href: "/faq", label: "FAQ" },
    { href: "/contact", label: "Contact" },
  ],
  legal: [
    { href: "/privacy", label: "Privacy" },
    { href: "/terms", label: "Terms" },
    { href: "/booking-policy", label: "Booking policy" },
  ],
};
