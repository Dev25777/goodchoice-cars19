import type { Metadata } from "next";
import { SITE_URL, type BusinessSettings } from "@/config/site";
import type { PublicVehicle } from "./types";
import { vehicleName } from "./whatsapp";
import { BODY_LABELS, FUEL_LABELS, TRANSMISSION_LABELS } from "./labels";

export function absoluteUrl(path = "/") {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function pageMetadata({ title, description, path, image = "/images/hero.webp", noIndex }: { title: string; description: string; path: string; image?: string; noIndex?: boolean }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, type: "website", siteName: "Good Choice Cars", locale: "en_IN", images: [{ url: image, width: 1600, height: 900, alt: title }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
    ...(noIndex ? { robots: { index: false, follow: true } } : {}),
  };
}

export function autoDealerJsonLd(b: BusinessSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    "@id": `${SITE_URL}/#dealer`,
    name: b.legalName,
    url: SITE_URL,
    image: absoluteUrl("/images/showroom.webp"),
    logo: absoluteUrl("/icon.svg"),
    telephone: b.phone,
    email: b.email,
    foundingDate: String(b.foundedYear),
    slogan: b.tagline,
    priceRange: "₹₹",
    address: {
      "@type": "PostalAddress",
      streetAddress: `${b.address.line1}, ${b.address.line2}`,
      addressLocality: b.address.city,
      addressRegion: b.address.state,
      postalCode: b.address.postalCode,
      addressCountry: b.address.country,
    },
    geo: { "@type": "GeoCoordinates", latitude: b.geo.lat, longitude: b.geo.lng },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens: b.hours.open,
        closes: b.hours.close,
      },
    ],
    areaServed: ["Belagavi", "Karnataka"],
    sameAs: [b.social.instagram, b.social.facebook],
  };
}

export function carJsonLd(v: PublicVehicle) {
  const url = absoluteUrl(`/cars/${v.slug}`);
  const img = v.images.map((i) => (i.url.startsWith("http") ? i.url : absoluteUrl(i.url)));
  return {
    "@context": "https://schema.org",
    "@type": "Car",
    name: vehicleName(v),
    url,
    sku: v.stockCode,
    brand: { "@type": "Brand", name: v.make },
    model: v.model,
    ...(v.variant ? { vehicleConfiguration: v.variant } : {}),
    ...(v.manufacturingYear ? { vehicleModelDate: String(v.manufacturingYear) } : {}),
    ...(v.kmDriven != null ? { mileageFromOdometer: { "@type": "QuantitativeValue", value: v.kmDriven, unitCode: "KMT" } } : {}),
    ...(v.fuelType ? { fuelType: FUEL_LABELS[v.fuelType] } : {}),
    ...(v.transmission ? { vehicleTransmission: TRANSMISSION_LABELS[v.transmission] } : {}),
    ...(v.bodyType ? { bodyType: BODY_LABELS[v.bodyType] } : {}),
    ...(v.exteriorColour ? { color: v.exteriorColour } : {}),
    ...(v.ownerCount != null ? { numberOfPreviousOwners: v.ownerCount } : {}),
    ...(v.engineCc ? { vehicleEngine: { "@type": "EngineSpecification", engineDisplacement: { "@type": "QuantitativeValue", value: v.engineCc, unitCode: "CMQ" } } } : {}),
    itemCondition: "https://schema.org/UsedCondition",
    ...(img.length ? { image: img } : {}),
    ...(v.description ? { description: v.description } : {}),
    // Offer only when a real asking price exists — never an invented one.
    ...(v.price != null
      ? {
          offers: {
            "@type": "Offer",
            price: v.price,
            priceCurrency: "INR",
            availability: v.status === "SOLD" ? "https://schema.org/SoldOut" : v.status === "AVAILABLE" ? "https://schema.org/InStock" : "https://schema.org/LimitedAvailability",
            url,
            seller: { "@id": `${SITE_URL}/#dealer` },
          },
        }
      : {}),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
  };
}

export function faqJsonLd(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };
}
