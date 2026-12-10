import "server-only";
import { cache } from "react";
import { prisma, withFallback } from "@/lib/db";
import { SEED_FAQS, SEED_POSTS, SEED_TESTIMONIALS } from "@/data/content";
import { BUSINESS_DEFAULTS, type BusinessSettings } from "@/config/site";
import type { BlogPostData, FaqData, TestimonialData } from "@/lib/types";

export async function getTestimonials(take?: number): Promise<TestimonialData[]> {
  return withFallback(
    async () =>
      (await prisma.testimonial.findMany({ where: { isPublished: true, deletedAt: null }, orderBy: [{ sortOrder: "asc" }, { reviewDate: "desc" }], take })).map((t) => ({
        id: t.id, authorName: t.authorName, location: t.location, rating: t.rating, body: t.body, source: t.source,
        sourceUrl: t.sourceUrl, reviewDate: t.reviewDate?.toISOString() ?? null, photoUrl: t.consentObtained ? t.photoUrl : null,
      })),
    () => SEED_TESTIMONIALS.slice(0, take).map((t, i) => ({ id: `t-${i}`, authorName: t.authorName, location: t.location, rating: t.rating, body: t.body, source: t.source, sourceUrl: null, reviewDate: t.reviewDate, photoUrl: null })),
    "getTestimonials",
  );
}

export async function getFaqs(): Promise<FaqData[]> {
  return withFallback(
    async () => (await prisma.faq.findMany({ where: { isPublished: true }, orderBy: [{ category: "asc" }, { sortOrder: "asc" }] })).map((f) => ({ id: f.id, question: f.question, answer: f.answer, category: f.category })),
    () => SEED_FAQS.map((f, i) => ({ id: `f-${i}`, ...f })),
    "getFaqs",
  );
}

const seedPost = (p: (typeof SEED_POSTS)[number], i: number): BlogPostData => ({
  id: `p-${i}`, slug: p.slug, title: p.title, excerpt: p.excerpt, content: p.content, coverImage: null, author: "Good Choice Cars",
  tags: p.tags, publishedAt: "2026-12-01T00:00:00.000Z", updatedAt: "2026-12-01T00:00:00.000Z", seoTitle: null, seoDescription: null,
});

export async function getPosts(): Promise<BlogPostData[]> {
  return withFallback(
    async () =>
      (await prisma.blogPost.findMany({ where: { status: "PUBLISHED", deletedAt: null, publishedAt: { lte: new Date() } }, orderBy: { publishedAt: "desc" } })).map((p) => ({
        id: p.id, slug: p.slug, title: p.title, excerpt: p.excerpt, content: p.content, coverImage: p.coverImage, author: p.author, tags: p.tags,
        publishedAt: p.publishedAt?.toISOString() ?? null, updatedAt: p.updatedAt.toISOString(), seoTitle: p.seoTitle, seoDescription: p.seoDescription,
      })),
    () => SEED_POSTS.map(seedPost),
    "getPosts",
  );
}

export const getPost = cache(async (slug: string) => (await getPosts()).find((p) => p.slug === slug) ?? null);

export type SiteSettings = {
  business: BusinessSettings;
  seo: { defaultTitle: string; defaultDescription: string; gaMeasurementId: string | null; gscVerification: string | null };
  banner: { enabled: boolean; text: string; href: string | null };
  about: { story: string };
};

export const DEFAULT_SETTINGS: SiteSettings = {
  business: BUSINESS_DEFAULTS as unknown as BusinessSettings,
  seo: {
    defaultTitle: "Good Choice Cars — Pre-Owned Cars in Belagavi",
    defaultDescription:
      "Pre-owned cars in Belagavi, presented with transparency. Buy, sell or exchange your car, with finance and insurance assistance. Serving Belagavi since 1986.",
    gaMeasurementId: process.env.NEXT_PUBLIC_GA_ID ?? null,
    gscVerification: process.env.NEXT_PUBLIC_GSC_VERIFICATION ?? null,
  },
  banner: { enabled: false, text: "", href: null },
  about: {
    story:
      "Good Choice Cars has helped families in Belagavi buy and sell cars since 1986. What began as a local dealership built on word of mouth is today a showroom in Shivaji Nagar, offering pre-owned cars alongside help with selling, exchange, finance and insurance.",
  },
};

/** Settings are stored as JSON rows keyed by section and merged over the defaults. */
export const getSettings = cache(async (): Promise<SiteSettings> => {
  return withFallback(
    async () => {
      const rows = await prisma.websiteSetting.findMany();
      const map = Object.fromEntries(rows.map((r) => [r.key, r.value])) as Partial<Record<keyof SiteSettings, object>>;
      return {
        business: { ...DEFAULT_SETTINGS.business, ...(map.business ?? {}) } as BusinessSettings,
        seo: { ...DEFAULT_SETTINGS.seo, ...(map.seo ?? {}) },
        banner: { ...DEFAULT_SETTINGS.banner, ...(map.banner ?? {}) },
        about: { ...DEFAULT_SETTINGS.about, ...(map.about ?? {}) },
      };
    },
    () => DEFAULT_SETTINGS,
    "getSettings",
  );
});
