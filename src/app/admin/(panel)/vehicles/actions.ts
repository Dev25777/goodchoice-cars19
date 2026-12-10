"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { audit, checkPermission, denied, type ActionState } from "@/lib/admin";
import { can } from "@/lib/rbac";
import { nextStockCode } from "@/lib/leads";
import { slugify } from "@/lib/utils";
import { storeUpload, UploadError } from "@/lib/uploads";
import { BODY_LABELS, DOC_TYPES, FUEL_LABELS, IMAGE_CATEGORY_LABELS, STATUS_LABELS, TRANSMISSION_LABELS, type VStatus } from "@/lib/labels";

const opt = <T extends z.ZodType>(s: T) => z.preprocess((v) => (v === "" || v == null ? undefined : v), s.optional());
const int = (min: number, max: number) => opt(z.coerce.number().int().min(min).max(max));
const str = (max: number) => opt(z.string().trim().max(max));
const en = <T extends Record<string, string>>(o: T) => opt(z.enum(Object.keys(o) as [keyof T & string]));
const date = opt(z.coerce.date());
const bool = z.preprocess((v) => v === "true" || v === "on", z.boolean());

const vehicleSchema = z.object({
  make: z.string().trim().min(1, "Required").max(60),
  model: z.string().trim().min(1, "Required").max(60),
  variant: str(80),
  manufacturingYear: int(1950, 2100),
  registrationYear: int(1950, 2100),
  registrationState: str(40),
  registrationNumber: str(20),
  kmDriven: int(0, 3_000_000),
  fuelType: en(FUEL_LABELS),
  transmission: en(TRANSMISSION_LABELS),
  engineCc: int(0, 10_000),
  bodyType: en(BODY_LABELS),
  exteriorColour: str(40),
  interiorColour: str(40),
  ownerCount: int(0, 20),
  insuranceValidTill: date,
  insuranceType: str(60),
  registrationValidTill: date,
  serviceHistory: str(2000),
  accidentDeclaration: str(2000),
  condition: str(2000),
  knownDefects: str(2000),
  price: int(0, 100_00_00_000),
  negotiable: z.preprocess((v) => (v === "" || v == null ? undefined : v === "true"), z.boolean().optional()),
  location: z.string().trim().min(1).max(60).default("Belagavi"),
  description: str(5000),
  highlights: str(3000),
  features: str(5000),
  videos: str(3000),
  seoTitle: str(120),
  seoDescription: str(300),
  isLuxury: bool,
  rcVerified: bool,
  status: en(STATUS_LABELS),
  isPublished: bool,
  isFeatured: bool,
  isSample: bool,
});

function revalidateVehicle(slug?: string) {
  revalidatePath("/");
  revalidatePath("/cars");
  revalidatePath("/featured");
  revalidatePath("/recently-added");
  revalidatePath("/luxury");
  revalidatePath("/sold");
  revalidatePath("/sitemap.xml");
  if (slug) revalidatePath(`/cars/${slug}`);
  revalidatePath("/admin/vehicles");
}

export async function saveVehicle(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await checkPermission("vehicles.write");
  if (!user) return denied;
  const id = (fd.get("id") as string) || null;
  const parsed = vehicleSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { ok: false, message: "Please fix the highlighted fields.", errors: z.flattenError(parsed.error).fieldErrors };
  const d = parsed.data;

  const lines = (s?: string) => (s ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
  const features = lines(d.features).map((l) => {
    const i = l.indexOf(":");
    return i > 0 ? { group: l.slice(0, i).trim().slice(0, 40), label: l.slice(i + 1).trim().slice(0, 120) } : { group: "General", label: l.slice(0, 120) };
  });
  const videos = lines(d.videos).filter((u) => /^https:\/\//.test(u)).map((url, i) => ({ url, sortOrder: i, provider: /youtu/.test(url) ? "youtube" : /instagram/.test(url) ? "instagram" : "other" }));

  const existing = id ? await prisma.vehicle.findFirst({ where: { id } }) : null;
  if (id && !existing) return { ok: false, message: "Vehicle not found." };

  const base = {
    make: d.make, model: d.model, variant: d.variant ?? null, manufacturingYear: d.manufacturingYear ?? null, registrationYear: d.registrationYear ?? null,
    registrationState: d.registrationState ?? null, registrationNumber: d.registrationNumber?.toUpperCase() ?? null, kmDriven: d.kmDriven ?? null,
    fuelType: d.fuelType ?? null, transmission: d.transmission ?? null, engineCc: d.engineCc ?? null, bodyType: d.bodyType ?? null,
    exteriorColour: d.exteriorColour ?? null, interiorColour: d.interiorColour ?? null, ownerCount: d.ownerCount ?? null,
    insuranceValidTill: d.insuranceValidTill ?? null, insuranceType: d.insuranceType ?? null, registrationValidTill: d.registrationValidTill ?? null,
    serviceHistory: d.serviceHistory ?? null, accidentDeclaration: d.accidentDeclaration ?? null, condition: d.condition ?? null, knownDefects: d.knownDefects ?? null,
    price: d.price ?? null, negotiable: d.negotiable ?? null, location: d.location, description: d.description ?? null, highlights: lines(d.highlights).slice(0, 12),
    seoTitle: d.seoTitle ?? null, seoDescription: d.seoDescription ?? null, isLuxury: d.isLuxury, isSample: d.isSample,
    rcVerified: d.rcVerified, rcVerifiedAt: d.rcVerified ? (existing?.rcVerified ? existing.rcVerifiedAt : new Date()) : null,
  };

  // Honest price-revision label: remember the previous price only when it goes down.
  const previousPrice = existing && existing.price != null && d.price != null ? (d.price < existing.price ? existing.price : d.price > existing.price ? null : existing.previousPrice) : (existing?.previousPrice ?? null);

  const canPublish = can(user.role, "vehicles.publish");
  const canFeature = can(user.role, "vehicles.feature");
  const status: VStatus = canPublish && d.status ? d.status : ((existing?.status as VStatus) ?? "COMING_SOON");
  const isPublished = canPublish ? d.isPublished : (existing?.isPublished ?? false);
  const isFeatured = canFeature ? d.isFeatured : (existing?.isFeatured ?? false);

  let vehicleId: string;
  let slug: string;
  if (!existing) {
    const stockCode = await nextStockCode();
    slug = slugify([d.manufacturingYear, d.make, d.model, d.variant].filter(Boolean).join(" "));
    if (await prisma.vehicle.findUnique({ where: { slug } })) slug = `${slug}-${stockCode.slice(-6).replace(/^0+/, "")}`;
    const v = await prisma.vehicle.create({
      data: {
        ...base, stockCode, slug, status, isPublished, isFeatured, previousPrice: null, createdById: user.id,
        publishedAt: isPublished ? new Date() : null, soldAt: status === "SOLD" ? new Date() : null,
        features: { create: features }, videos: { create: videos },
        statusHistory: { create: { toStatus: status, changedById: user.id, note: "Created" } },
      },
    });
    vehicleId = v.id;
    await audit(user, "vehicle.create", "vehicle", v.id, { stockCode });
  } else {
    slug = existing.slug;
    await prisma.$transaction([
      prisma.vehicle.update({
        where: { id: existing.id },
        data: {
          ...base, previousPrice, status, isPublished, isFeatured,
          publishedAt: isPublished && !existing.publishedAt ? new Date() : existing.publishedAt,
          soldAt: status === "SOLD" ? (existing.soldAt ?? new Date()) : null,
        },
      }),
      prisma.vehicleFeature.deleteMany({ where: { vehicleId: existing.id } }),
      prisma.vehicleFeature.createMany({ data: features.map((f) => ({ ...f, vehicleId: existing.id })) }),
      prisma.vehicleVideo.deleteMany({ where: { vehicleId: existing.id } }),
      prisma.vehicleVideo.createMany({ data: videos.map((v) => ({ ...v, vehicleId: existing.id })) }),
      ...(status !== existing.status ? [prisma.vehicleStatusHistory.create({ data: { vehicleId: existing.id, fromStatus: existing.status, toStatus: status, changedById: user.id } })] : []),
    ]);
    vehicleId = existing.id;
    await audit(user, "vehicle.update", "vehicle", existing.id, { status: status !== existing.status ? `${existing.status}→${status}` : undefined, price: d.price !== existing.price ? `${existing.price}→${d.price}` : undefined });
  }
  revalidateVehicle(slug);
  if (!existing) redirect(`/admin/vehicles/${vehicleId}?created=1`);
  return { ok: true, message: "Saved." };
}

/** Quick status change with a note — used from the list and the detail page. */
export async function changeStatus(fd: FormData) {
  const user = await checkPermission("vehicles.publish");
  if (!user) return;
  const id = String(fd.get("id"));
  const status = String(fd.get("status")) as VStatus;
  if (!(status in STATUS_LABELS)) return;
  const v = await prisma.vehicle.findUnique({ where: { id } });
  if (!v || v.status === status) return;
  await prisma.$transaction([
    prisma.vehicle.update({ where: { id }, data: { status, soldAt: status === "SOLD" ? new Date() : null } }),
    prisma.vehicleStatusHistory.create({ data: { vehicleId: id, fromStatus: v.status, toStatus: status, changedById: user.id, note: (fd.get("note") as string)?.slice(0, 300) || null } }),
  ]);
  await audit(user, "vehicle.status", "vehicle", id, { from: v.status, to: status });
  revalidateVehicle(v.slug);
}

export async function toggleFlag(fd: FormData) {
  const id = String(fd.get("id"));
  const flag = String(fd.get("flag"));
  const user = await checkPermission(flag === "isFeatured" ? "vehicles.feature" : "vehicles.publish");
  if (!user || (flag !== "isFeatured" && flag !== "isPublished")) return;
  const v = await prisma.vehicle.findUnique({ where: { id } });
  if (!v) return;
  const value = !v[flag];
  await prisma.vehicle.update({ where: { id }, data: { [flag]: value, ...(flag === "isPublished" && value && !v.publishedAt ? { publishedAt: new Date() } : {}) } });
  await audit(user, `vehicle.${flag}`, "vehicle", id, { value });
  revalidateVehicle(v.slug);
}

export async function archiveVehicle(fd: FormData) {
  const user = await checkPermission("vehicles.delete");
  if (!user) return;
  const id = String(fd.get("id"));
  const restore = fd.get("restore") === "1";
  const v = await prisma.vehicle.update({ where: { id }, data: restore ? { deletedAt: null } : { deletedAt: new Date(), isPublished: false } });
  await audit(user, restore ? "vehicle.restore" : "vehicle.archive", "vehicle", id);
  revalidateVehicle(v.slug);
  if (!restore) redirect("/admin/vehicles");
}

// ── Media ────────────────────────────────────────────────────────────

export async function uploadImages(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await checkPermission("vehicles.write");
  if (!user) return denied;
  const vehicleId = String(fd.get("vehicleId"));
  const category = String(fd.get("category") || "EXTERIOR");
  if (!(category in IMAGE_CATEGORY_LABELS)) return { ok: false, message: "Invalid category." };
  const files = fd.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  if (!files.length) return { ok: false, message: "Choose at least one image." };
  if (files.length > 30) return { ok: false, message: "Upload at most 30 images at a time." };
  const v = await prisma.vehicle.findUnique({ where: { id: vehicleId }, include: { images: { select: { id: true, sortOrder: true, isCover: true } } } });
  if (!v) return { ok: false, message: "Vehicle not found." };
  let order = Math.max(-1, ...v.images.map((i) => i.sortOrder)) + 1;
  let hasCover = v.images.some((i) => i.isCover);
  const alt = `${v.manufacturingYear ?? ""} ${v.make} ${v.model} ${v.variant ?? ""} — ${IMAGE_CATEGORY_LABELS[category as keyof typeof IMAGE_CATEGORY_LABELS]}`.trim();
  try {
    for (const f of files) {
      const up = await storeUpload(f, `vehicles/${v.stockCode}`, ["jpg", "png", "webp"], 15 * 1024 * 1024);
      await prisma.vehicleImage.create({ data: { vehicleId, url: up.url, publicId: up.publicId, alt, category: category as keyof typeof IMAGE_CATEGORY_LABELS, sortOrder: order++, isCover: !hasCover } });
      hasCover = true;
    }
  } catch (e) {
    if (e instanceof UploadError) return { ok: false, message: e.message };
    throw e;
  }
  await audit(user, "vehicle.images_upload", "vehicle", vehicleId, { count: files.length });
  revalidateVehicle(v.slug);
  revalidatePath(`/admin/vehicles/${vehicleId}`);
  return { ok: true, message: `${files.length} image${files.length > 1 ? "s" : ""} uploaded.` };
}

export async function imageAction(fd: FormData) {
  const user = await checkPermission("vehicles.write");
  if (!user) return;
  const id = String(fd.get("imageId"));
  const op = String(fd.get("op"));
  const img = await prisma.vehicleImage.findUnique({ where: { id }, include: { vehicle: { select: { slug: true } } } });
  if (!img) return;
  if (op === "delete") {
    await prisma.vehicleImage.delete({ where: { id } });
    if (img.isCover) {
      const next = await prisma.vehicleImage.findFirst({ where: { vehicleId: img.vehicleId }, orderBy: { sortOrder: "asc" } });
      if (next) await prisma.vehicleImage.update({ where: { id: next.id }, data: { isCover: true } });
    }
  } else if (op === "cover") {
    await prisma.$transaction([
      prisma.vehicleImage.updateMany({ where: { vehicleId: img.vehicleId }, data: { isCover: false } }),
      prisma.vehicleImage.update({ where: { id }, data: { isCover: true } }),
    ]);
  } else if (op === "up" || op === "down") {
    const neighbour = await prisma.vehicleImage.findFirst({
      where: { vehicleId: img.vehicleId, sortOrder: op === "up" ? { lt: img.sortOrder } : { gt: img.sortOrder } },
      orderBy: { sortOrder: op === "up" ? "desc" : "asc" },
    });
    if (neighbour)
      await prisma.$transaction([
        prisma.vehicleImage.update({ where: { id }, data: { sortOrder: neighbour.sortOrder } }),
        prisma.vehicleImage.update({ where: { id: neighbour.id }, data: { sortOrder: img.sortOrder } }),
      ]);
  } else if (op === "category") {
    const c = String(fd.get("category"));
    if (c in IMAGE_CATEGORY_LABELS) await prisma.vehicleImage.update({ where: { id }, data: { category: c as keyof typeof IMAGE_CATEGORY_LABELS } });
  }
  await audit(user, `vehicle.image_${op}`, "vehicle", img.vehicleId, { imageId: id });
  revalidateVehicle(img.vehicle.slug);
  revalidatePath(`/admin/vehicles/${img.vehicleId}`);
}

export async function uploadDocument(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await checkPermission("vehicles.write");
  if (!user) return denied;
  const vehicleId = String(fd.get("vehicleId"));
  const type = String(fd.get("type"));
  const title = String(fd.get("title") || "").trim().slice(0, 120);
  const file = fd.get("file");
  if (!(DOC_TYPES as readonly string[]).includes(type) || !title) return { ok: false, message: "Choose a type and enter a title." };
  if (!(file instanceof File) || !file.size) return { ok: false, message: "Choose a file." };
  const v = await prisma.vehicle.findUnique({ where: { id: vehicleId } });
  if (!v) return { ok: false, message: "Vehicle not found." };
  try {
    const up = await storeUpload(file, `documents/${v.stockCode}`, ["pdf", "jpg", "png", "webp"], 15 * 1024 * 1024);
    const verified = fd.get("verified") === "true";
    await prisma.vehicleDocument.create({ data: { vehicleId, type: type as (typeof DOC_TYPES)[number], title, url: up.url, isPublic: fd.get("isPublic") === "true", verified, verifiedAt: verified ? new Date() : null } });
  } catch (e) {
    if (e instanceof UploadError) return { ok: false, message: e.message };
    throw e;
  }
  await audit(user, "vehicle.document_upload", "vehicle", vehicleId, { type, title });
  revalidateVehicle(v.slug);
  revalidatePath(`/admin/vehicles/${vehicleId}`);
  return { ok: true, message: "Document added." };
}

export async function documentAction(fd: FormData) {
  const user = await checkPermission("vehicles.write");
  if (!user) return;
  const id = String(fd.get("documentId"));
  const op = String(fd.get("op"));
  const doc = await prisma.vehicleDocument.findUnique({ where: { id }, include: { vehicle: { select: { slug: true } } } });
  if (!doc) return;
  if (op === "delete") await prisma.vehicleDocument.delete({ where: { id } });
  if (op === "public") await prisma.vehicleDocument.update({ where: { id }, data: { isPublic: !doc.isPublic } });
  if (op === "verify") await prisma.vehicleDocument.update({ where: { id }, data: { verified: !doc.verified, verifiedAt: doc.verified ? null : new Date() } });
  await audit(user, `vehicle.document_${op}`, "vehicle", doc.vehicleId, { documentId: id });
  revalidateVehicle(doc.vehicle.slug);
  revalidatePath(`/admin/vehicles/${doc.vehicleId}`);
}

export async function saveInspection(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await checkPermission("vehicles.write");
  if (!user) return denied;
  const vehicleId = String(fd.get("vehicleId"));
  const v = await prisma.vehicle.findUnique({ where: { id: vehicleId }, include: { inspections: { orderBy: { createdAt: "desc" }, take: 1 } } });
  if (!v) return { ok: false, message: "Vehicle not found." };
  let reportUrl = v.inspections[0]?.reportUrl ?? null;
  const file = fd.get("report");
  try {
    if (file instanceof File && file.size) reportUrl = (await storeUpload(file, `inspections/${v.stockCode}`, ["pdf", "jpg", "png", "webp"], 15 * 1024 * 1024)).url;
  } catch (e) {
    if (e instanceof UploadError) return { ok: false, message: e.message };
    throw e;
  }
  const completed = fd.get("completed") === "true";
  const data = {
    completed,
    inspectedAt: fd.get("inspectedAt") ? new Date(String(fd.get("inspectedAt"))) : null,
    inspectorName: String(fd.get("inspectorName") || "").slice(0, 80) || null,
    summary: String(fd.get("summary") || "").slice(0, 2000) || null,
    isPublic: completed && fd.get("isPublic") === "true",
    reportUrl,
  };
  if (v.inspections[0]) await prisma.vehicleInspection.update({ where: { id: v.inspections[0].id }, data });
  else await prisma.vehicleInspection.create({ data: { vehicleId, ...data } });
  await audit(user, "vehicle.inspection", "vehicle", vehicleId, { completed, isPublic: data.isPublic });
  revalidateVehicle(v.slug);
  revalidatePath(`/admin/vehicles/${vehicleId}`);
  return { ok: true, message: "Inspection saved." };
}
