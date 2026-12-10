import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/site";
import { allVehicleSlugs } from "@/lib/data/vehicles";
import { getPosts } from "@/lib/data/content";

export const revalidate = 3600;

const STATIC: [string, number, MetadataRoute.Sitemap[number]["changeFrequency"]][] = [
  ["/", 1, "daily"], ["/cars", 0.9, "daily"], ["/recently-added", 0.8, "daily"], ["/featured", 0.7, "weekly"], ["/luxury", 0.6, "weekly"],
  ["/sell", 0.8, "monthly"], ["/exchange", 0.7, "monthly"], ["/finance", 0.7, "monthly"], ["/insurance", 0.5, "monthly"],
  ["/why-us", 0.5, "yearly"], ["/about", 0.5, "yearly"], ["/testimonials", 0.4, "monthly"], ["/faq", 0.5, "monthly"], ["/contact", 0.7, "yearly"],
  ["/blog", 0.5, "weekly"], ["/sold", 0.3, "weekly"], ["/privacy", 0.1, "yearly"], ["/terms", 0.1, "yearly"], ["/booking-policy", 0.1, "yearly"],
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [vehicles, posts] = await Promise.all([allVehicleSlugs(), getPosts()]);
  const now = new Date();
  return [
    ...STATIC.map(([path, priority, changeFrequency]) => ({ url: `${SITE_URL}${path}`, lastModified: now, priority, changeFrequency })),
    ...vehicles.map((v) => ({ url: `${SITE_URL}/cars/${v.slug}`, lastModified: v.updatedAt, priority: 0.8, changeFrequency: "weekly" as const })),
    ...posts.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: new Date(p.updatedAt), priority: 0.4, changeFrequency: "monthly" as const })),
  ];
}
