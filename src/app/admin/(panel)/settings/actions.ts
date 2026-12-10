"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { audit, checkPermission, denied, type ActionState } from "@/lib/admin";
import { getSettings } from "@/lib/data/content";
import { normalisePhone } from "@/lib/validation";

const s = (max: number) => z.string().trim().max(max);
const url = z.union([z.literal(""), z.url().max(300)]);

const businessSchema = z.object({
  name: s(80).min(2), legalName: s(80).min(2), tagline: s(160), foundedYear: z.coerce.number().int().min(1900).max(2100),
  line1: s(120), line2: s(120), city: s(60), state: s(60), postalCode: s(10),
  lat: z.coerce.number().min(-90).max(90), lng: z.coerce.number().min(-180).max(180),
  hoursSummary: s(120), hoursDays: s(80), open: z.string().regex(/^\d{2}:\d{2}$/), close: z.string().regex(/^\d{2}:\d{2}$/),
  phone: s(20), whatsapp: s(20), email: z.email(), altPhones: s(200),
  rating: z.coerce.number().min(0).max(5), reviewCount: z.coerce.number().int().min(0), reviewsUrl: url,
});

const marketingSchema = z.object({
  instagram: url, facebook: url,
  defaultTitle: s(120).min(10), defaultDescription: s(300).min(30),
  gaMeasurementId: z.union([z.literal(""), z.string().regex(/^G-[A-Z0-9]{4,12}$/, "Format: G-XXXXXXX")]),
  gscVerification: s(120),
  bannerEnabled: z.preprocess((v) => v === "true", z.boolean()), bannerText: s(160), bannerHref: z.union([z.literal(""), z.string().regex(/^\/[\w\-/?=&%]*$|^https:\/\//, "Use a site path like /cars or an https link")]),
  aboutStory: s(6000).min(20),
});

const toDisplay = (ten: string) => `+91 ${ten.slice(0, 5)} ${ten.slice(5)}`;

async function put(key: string, value: object, userId: string) {
  await prisma.websiteSetting.upsert({ where: { key }, update: { value, updatedById: userId }, create: { key, value, updatedById: userId } });
}

export async function saveBusiness(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await checkPermission("settings.business");
  if (!user) return denied;
  const p = businessSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, message: "Please check the highlighted fields.", errors: z.flattenError(p.error).fieldErrors };
  const d = p.data;
  const phone = normalisePhone(d.phone);
  const wa = normalisePhone(d.whatsapp);
  if (!phone || !wa) return { ok: false, message: "Enter valid 10-digit Indian numbers.", errors: { phone: phone ? undefined : ["Invalid"], whatsapp: wa ? undefined : ["Invalid"] } };
  const current = (await getSettings()).business;
  const value = {
    ...current,
    name: d.name, legalName: d.legalName, tagline: d.tagline, foundedYear: d.foundedYear,
    address: { line1: d.line1, line2: d.line2, city: d.city, state: d.state, postalCode: d.postalCode, country: "IN" },
    geo: { lat: d.lat, lng: d.lng },
    hours: { summary: d.hoursSummary, days: d.hoursDays, open: d.open, close: d.close },
    phone: `+91${phone}`, phoneDisplay: toDisplay(phone), whatsapp: `91${wa}`, email: d.email,
    altPhones: d.altPhones.split(",").map((x) => normalisePhone(x)).filter(Boolean).map((x) => `+91${x}`),
    reviews: { ...current.reviews, rating: d.rating, count: d.reviewCount, url: d.reviewsUrl || current.reviews.url },
  };
  await put("business", value, user.id);
  await audit(user, "settings.business", "website_setting", "business");
  revalidatePath("/", "layout");
  return { ok: true, message: "Business details saved. The website updates within a few seconds." };
}

export async function saveMarketing(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await checkPermission("settings.marketing");
  if (!user) return denied;
  const p = marketingSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, message: "Please check the highlighted fields.", errors: z.flattenError(p.error).fieldErrors };
  const d = p.data;
  const cur = await getSettings();
  await put("business", { ...cur.business, social: { instagram: d.instagram || cur.business.social.instagram, facebook: d.facebook || cur.business.social.facebook } }, user.id);
  await put("seo", { defaultTitle: d.defaultTitle, defaultDescription: d.defaultDescription, gaMeasurementId: d.gaMeasurementId || null, gscVerification: d.gscVerification || null }, user.id);
  await put("banner", { enabled: d.bannerEnabled && !!d.bannerText, text: d.bannerText, href: d.bannerHref || null }, user.id);
  await put("about", { story: d.aboutStory }, user.id);
  await audit(user, "settings.marketing", "website_setting", "marketing");
  revalidatePath("/", "layout");
  return { ok: true, message: "Saved. The website updates within a few seconds." };
}
