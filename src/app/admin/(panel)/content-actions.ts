"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { audit, checkPermission, denied, type ActionState } from "@/lib/admin";
import { slugify } from "@/lib/utils";
import { storeUpload, UploadError } from "@/lib/uploads";

const str = (max: number) => z.preprocess((v) => (v === "" || v == null ? undefined : v), z.string().trim().max(max).optional());
const bool = z.preprocess((v) => v === "true" || v === "on", z.boolean());
const fe = (e: z.ZodError) => z.flattenError(e).fieldErrors as Record<string, string[] | undefined>;

// ── Testimonials ──────────────────────────────────────────────
const testimonialSchema = z.object({
  id: str(40),
  authorName: z.string().trim().min(1, "Required").max(80),
  location: str(60),
  rating: z.preprocess((v) => (v === "" ? undefined : Number(v)), z.number().int().min(1).max(5).optional()),
  body: z.string().trim().min(5, "Required").max(2000),
  source: z.enum(["GOOGLE", "WEBSITE", "FACEBOOK", "IN_PERSON"]),
  sourceUrl: z.preprocess((v) => (v === "" ? undefined : v), z.url().max(500).optional()),
  reviewDate: z.preprocess((v) => (v === "" ? undefined : v), z.coerce.date().optional()),
  consentObtained: bool,
  isPublished: bool,
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export async function saveTestimonial(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await checkPermission("content.write");
  if (!user) return denied;
  const p = testimonialSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, message: "Please check the form.", errors: fe(p.error) };
  const { id, ...data } = p.data;
  let photoUrl: string | undefined;
  const photo = fd.get("photo");
  if (photo instanceof File && photo.size) {
    if (!data.consentObtained) return { ok: false, message: "Customer photographs can only be added with recorded consent." };
    try { photoUrl = (await storeUpload(photo, "testimonials")).url; } catch (e) { if (e instanceof UploadError) return { ok: false, message: e.message }; throw e; }
  }
  const payload = { ...data, location: data.location ?? null, rating: data.rating ?? null, sourceUrl: data.sourceUrl ?? null, reviewDate: data.reviewDate ?? null, ...(photoUrl ? { photoUrl } : {}) };
  const t = id ? await prisma.testimonial.update({ where: { id }, data: payload }) : await prisma.testimonial.create({ data: payload });
  await audit(user, id ? "testimonial.update" : "testimonial.create", "testimonial", t.id);
  revalidatePath("/", "layout");
  return { ok: true, message: "Saved." };
}

export async function deleteTestimonial(fd: FormData) {
  const user = await checkPermission("content.write");
  if (!user) return;
  const id = String(fd.get("id"));
  await prisma.testimonial.update({ where: { id }, data: { deletedAt: new Date(), isPublished: false } });
  await audit(user, "testimonial.delete", "testimonial", id);
  revalidatePath("/", "layout");
}

// ── FAQs ──────────────────────────────────────────────────────
const faqSchema = z.object({
  id: str(40),
  question: z.string().trim().min(5).max(300),
  answer: z.string().trim().min(5).max(3000),
  category: z.string().trim().min(1).max(40).default("General"),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isPublished: bool,
});

export async function saveFaq(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await checkPermission("content.write");
  if (!user) return denied;
  const p = faqSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, message: "Please check the form.", errors: fe(p.error) };
  const { id, ...data } = p.data;
  const f = id ? await prisma.faq.update({ where: { id }, data }) : await prisma.faq.create({ data });
  await audit(user, id ? "faq.update" : "faq.create", "faq", f.id);
  revalidatePath("/faq");
  return { ok: true, message: "Saved." };
}

export async function deleteFaq(fd: FormData) {
  const user = await checkPermission("content.write");
  if (!user) return;
  const id = String(fd.get("id"));
  await prisma.faq.delete({ where: { id } });
  await audit(user, "faq.delete", "faq", id);
  revalidatePath("/faq");
}

// ── Blog ──────────────────────────────────────────────────────
const postSchema = z.object({
  id: str(40),
  title: z.string().trim().min(3).max(160),
  slug: str(96),
  excerpt: str(300),
  content: z.string().trim().min(20, "Write at least a paragraph.").max(50_000),
  tags: str(200),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  publishedAt: z.preprocess((v) => (v === "" ? undefined : v), z.coerce.date().optional()),
  seoTitle: str(120),
  seoDescription: str(300),
});

export async function savePost(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await checkPermission("content.write");
  if (!user) return denied;
  const p = postSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, message: "Please check the form.", errors: fe(p.error) };
  const { id, tags, ...d } = p.data;
  const slug = slugify(d.slug || d.title);
  const clash = await prisma.blogPost.findFirst({ where: { slug, NOT: id ? { id } : undefined } });
  if (clash) return { ok: false, message: "Another guide already uses this URL.", errors: { slug: ["Already in use"] } };
  let coverImage: string | undefined;
  const cover = fd.get("cover");
  if (cover instanceof File && cover.size) {
    try { coverImage = (await storeUpload(cover, "blog")).url; } catch (e) { if (e instanceof UploadError) return { ok: false, message: e.message }; throw e; }
  }
  const data = {
    ...d, slug, excerpt: d.excerpt ?? null, seoTitle: d.seoTitle ?? null, seoDescription: d.seoDescription ?? null,
    tags: (tags ?? "").split(",").map((t) => t.trim()).filter(Boolean).slice(0, 8),
    publishedAt: d.status === "PUBLISHED" ? (d.publishedAt ?? new Date()) : (d.publishedAt ?? null),
    ...(coverImage ? { coverImage } : {}),
  };
  const post = id ? await prisma.blogPost.update({ where: { id }, data }) : await prisma.blogPost.create({ data });
  await audit(user, id ? "blog.update" : "blog.create", "blog_post", post.id, { status: post.status });
  revalidatePath("/blog");
  revalidatePath(`/blog/${post.slug}`);
  revalidatePath("/sitemap.xml");
  if (!id) redirect(`/admin/blog/${post.id}`);
  return { ok: true, message: "Saved." };
}

export async function deletePost(fd: FormData) {
  const user = await checkPermission("content.write");
  if (!user) return;
  const id = String(fd.get("id"));
  await prisma.blogPost.update({ where: { id }, data: { deletedAt: new Date(), status: "ARCHIVED" } });
  await audit(user, "blog.delete", "blog_post", id);
  revalidatePath("/blog");
  redirect("/admin/blog");
}
