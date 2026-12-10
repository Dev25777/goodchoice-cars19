import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  const isProd = process.env.VERCEL_ENV ? process.env.VERCEL_ENV === "production" : process.env.NEXT_PUBLIC_ALLOW_INDEXING !== "false";
  return {
    rules: isProd ? [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/compare", "/favourites", "/*/brochure"] }] : [{ userAgent: "*", disallow: "/" }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
