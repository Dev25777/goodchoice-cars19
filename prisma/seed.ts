/**
 * Seed: roles & permissions, the owner account, sample inventory, genuine
 * testimonials, FAQs, guides and website settings. Safe to re-run (upserts).
 *
 *   SEED_ADMIN_EMAIL=owner@example.com SEED_ADMIN_PASSWORD='…' npm run db:seed
 */
import "dotenv/config";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { PERMISSIONS, ROLE_PERMISSIONS } from "../src/lib/rbac";
import { ROLE_LABELS, type RoleKey } from "../src/lib/labels";
import { SAMPLE_VEHICLES } from "../src/data/sample-vehicles";
import { SEED_FAQS, SEED_POSTS, SEED_TESTIMONIALS } from "../src/data/content";
import { BUSINESS_DEFAULTS } from "../src/config/site";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

async function main() {
  // Permissions & roles
  for (const [key, label] of Object.entries(PERMISSIONS)) {
    await prisma.permission.upsert({ where: { key }, update: { label }, create: { key, label } });
  }
  for (const [name, perms] of Object.entries(ROLE_PERMISSIONS) as [RoleKey, string[]][]) {
    await prisma.role.upsert({
      where: { name },
      update: { label: ROLE_LABELS[name], permissions: { set: perms.map((key) => ({ key })) } },
      create: { name, label: ROLE_LABELS[name], permissions: { connect: perms.map((key) => ({ key })) } },
    });
  }

  // Owner account
  const email = (process.env.SEED_ADMIN_EMAIL ?? BUSINESS_DEFAULTS.email).toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (!existing) {
    const password = process.env.SEED_ADMIN_PASSWORD ?? randomBytes(12).toString("base64url");
    const role = await prisma.role.findUniqueOrThrow({ where: { name: "SUPER_ADMIN" } });
    await prisma.user.create({ data: { name: "Owner", email, passwordHash: await bcrypt.hash(password, 12), roleId: role.id } });
    console.log(`\n  Owner account created: ${email}`);
    if (!process.env.SEED_ADMIN_PASSWORD) console.log(`  Temporary password:    ${password}\n  → Sign in at /admin/login and change it immediately.\n`);
  }

  // Sample inventory (flagged isSample — replace with verified stock)
  const now = Date.now();
  for (const s of SAMPLE_VEHICLES) {
    const createdAt = new Date(now - s.daysAgo * 86_400_000);
    const data = {
      stockCode: s.stockCode, make: s.make, model: s.model, variant: s.variant, manufacturingYear: s.manufacturingYear,
      fuelType: s.fuelType, transmission: s.transmission, bodyType: s.bodyType, ownerCount: s.ownerCount, price: s.price,
      isFeatured: s.isFeatured, description: s.description, isSample: true, isPublished: true, status: "AVAILABLE" as const,
      location: "Belagavi", publishedAt: createdAt,
    };
    const v = await prisma.vehicle.upsert({ where: { slug: s.slug }, update: {}, create: { slug: s.slug, ...data, createdAt } });
    const hasHistory = await prisma.vehicleStatusHistory.count({ where: { vehicleId: v.id } });
    if (!hasHistory) await prisma.vehicleStatusHistory.create({ data: { vehicleId: v.id, toStatus: "AVAILABLE", note: "Seeded sample listing" } });
    // Representative studio image (not the actual car) until real photographs are uploaded
    const hasImage = await prisma.vehicleImage.count({ where: { vehicleId: v.id } });
    if (!hasImage) {
      await prisma.vehicleImage.create({
        data: { vehicleId: v.id, url: `/images/cars/${s.slug}.webp`, publicId: `representative/${s.slug}`, alt: `${s.make} ${s.model} (representative image)`, isCover: true, width: 1600, height: 1000 },
      });
    }
  }
  await prisma.$executeRaw`INSERT INTO counters ("key","value") VALUES ('vehicle', ${SAMPLE_VEHICLES.length}) ON CONFLICT ("key") DO UPDATE SET "value" = GREATEST(counters."value", EXCLUDED."value")`;

  // Testimonials — genuine Google review excerpts only
  if ((await prisma.testimonial.count()) === 0) {
    for (const t of SEED_TESTIMONIALS) {
      await prisma.testimonial.create({ data: { ...t, reviewDate: new Date(t.reviewDate), consentObtained: false, isPublished: true } });
    }
  }

  if ((await prisma.faq.count()) === 0) {
    await prisma.faq.createMany({ data: SEED_FAQS.map((f, i) => ({ ...f, sortOrder: i })) });
  }

  for (const [i, p] of SEED_POSTS.entries()) {
    await prisma.blogPost.upsert({
      where: { slug: p.slug },
      update: {},
      create: { ...p, status: "PUBLISHED", publishedAt: new Date(now - (i + 1) * 7 * 86_400_000) },
    });
  }

  const settings: Record<string, object> = {
    business: BUSINESS_DEFAULTS,
    seo: {
      defaultTitle: "Good Choice Cars — Pre-Owned Cars in Belagavi",
      defaultDescription: "Pre-owned cars in Belagavi, presented with transparency. Buy, sell or exchange your car, with finance and insurance assistance. Serving Belagavi since 1986.",
      gaMeasurementId: null,
      gscVerification: null,
    },
    banner: { enabled: false, text: "", href: null },
    about: {
      story: "Good Choice Cars has helped families in Belagavi buy and sell cars since 1986. What began as a local dealership built on word of mouth is today a showroom in Shivaji Nagar, offering pre-owned cars alongside help with selling, exchange, finance and insurance.\n\nOur approach is simple: present every car honestly, answer every question plainly, and let customers decide in their own time.",
    },
  };
  for (const [key, value] of Object.entries(settings)) {
    await prisma.websiteSetting.upsert({ where: { key }, update: {}, create: { key, value } });
  }
  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
