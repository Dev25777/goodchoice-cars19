import "server-only";
import { prisma } from "./db";
import { ENQUIRY_CODE_PREFIX, type EType } from "./labels";
import type { EnquiryInput, ExchangeInput, SellInput } from "./validation";

/** Atomically allocate the next human-readable enquiry ID, e.g. GCC-SELL-2026-000123. */
export async function nextEnquiryCode(type: EType, tx: Pick<typeof prisma, "$queryRaw"> = prisma): Promise<string> {
  const prefix = ENQUIRY_CODE_PREFIX[type];
  const year = new Date().getFullYear();
  const key = `enquiry:${prefix}:${year}`;
  const rows = await tx.$queryRaw<{ value: number }[]>`
    INSERT INTO counters ("key", "value") VALUES (${key}, 1)
    ON CONFLICT ("key") DO UPDATE SET "value" = counters."value" + 1
    RETURNING "value"`;
  return `GCC-${prefix}-${year}-${String(rows[0].value).padStart(6, "0")}`;
}

/** Allocate the next stock code for a vehicle, e.g. GCC-V-000042. */
export async function nextStockCode(): Promise<string> {
  const rows = await prisma.$queryRaw<{ value: number }[]>`
    INSERT INTO counters ("key", "value") VALUES ('vehicle', 1)
    ON CONFLICT ("key") DO UPDATE SET "value" = counters."value" + 1
    RETURNING "value"`;
  return `GCC-V-${String(rows[0].value).padStart(6, "0")}`;
}

type Meta = { ipHash: string; userAgent: string | null };

async function resolveVehicleId(id?: string) {
  if (!id || id.startsWith("sample-")) return null;
  const v = await prisma.vehicle.findFirst({ where: { id, deletedAt: null }, select: { id: true } });
  return v?.id ?? null;
}

const base = (input: EnquiryInput | SellInput | ExchangeInput, meta: Meta) => ({
  name: input.name,
  phone: input.phone,
  whatsapp: input.whatsapp ?? null,
  email: input.email ?? null,
  consentContact: input.consentContact,
  consentWhatsapp: input.consentWhatsapp,
  sourcePage: input.sourcePage ?? null,
  utmSource: input.utm_source ?? null,
  utmMedium: input.utm_medium ?? null,
  utmCampaign: input.utm_campaign ?? null,
  ipHash: meta.ipHash,
  userAgent: meta.userAgent,
});

export async function createEnquiry(input: EnquiryInput, meta: Meta) {
  const vehicleId = await resolveVehicleId(input.vehicleId);
  const messageParts = [
    input.message,
    !vehicleId && input.vehicleLabel ? `Vehicle: ${input.vehicleLabel}` : null,
    input.vehicleText ? `Looking for: ${input.vehicleText}` : null,
    input.preferredSlot && input.type === "CALLBACK" ? `Preferred time: ${input.preferredSlot}` : null,
  ].filter(Boolean);

  return prisma.$transaction(async (tx) => {
    const enquiryCode = await nextEnquiryCode(input.type, tx);
    const enquiry = await tx.enquiry.create({
      data: {
        ...base(input, meta),
        enquiryCode,
        type: input.type,
        message: messageParts.join("\n") || null,
        vehicleId,
        ...(input.type === "TEST_DRIVE" || input.type === "SHOWROOM_VISIT"
          ? { testDrive: { create: { vehicleId, isShowroomVisit: input.type === "SHOWROOM_VISIT", preferredDate: input.preferredDate ?? null, preferredSlot: input.preferredSlot ?? null, hasLicence: input.hasLicence ?? null } } }
          : {}),
        ...(input.type === "FINANCE"
          ? {
              financeLead: {
                create: {
                  vehicleId, vehiclePrice: input.vehiclePrice ?? null, downPayment: input.downPayment ?? null, loanAmount: input.loanAmount ?? null,
                  tenureMonths: input.tenureMonths ?? null, interestRate: input.interestRate ?? null, employmentType: input.employmentType ?? null,
                  monthlyIncome: input.monthlyIncome ?? null, city: input.city ?? null,
                },
              },
            }
          : {}),
      },
    });
    if (vehicleId) await tx.vehicle.update({ where: { id: vehicleId }, data: { enquiryCount: { increment: 1 } } });
    return enquiry;
  });
}

export async function createSellLead(input: SellInput, photos: string[], meta: Meta) {
  return prisma.$transaction(async (tx) => {
    const enquiryCode = await nextEnquiryCode("SELL", tx);
    return tx.enquiry.create({
      data: {
        ...base(input, meta),
        enquiryCode,
        type: "SELL",
        message: input.message ?? null,
        sellLead: {
          create: {
            make: input.make, model: input.model, variant: input.variant ?? null, registrationYear: input.registrationYear ?? null,
            manufacturingYear: input.manufacturingYear ?? null, kmDriven: input.kmDriven ?? null, fuelType: input.fuelType ?? null,
            transmission: input.transmission ?? null, ownerCount: input.ownerCount ?? null, insuranceValidTill: input.insuranceValidTill ?? null,
            expectedPrice: input.expectedPrice ?? null, city: input.city ?? null, photos,
          },
        },
      },
    });
  });
}

export async function createExchangeLead(input: ExchangeInput, photos: string[], meta: Meta) {
  const desiredVehicleId = await resolveVehicleId(input.desiredVehicleId);
  return prisma.$transaction(async (tx) => {
    const enquiryCode = await nextEnquiryCode("EXCHANGE", tx);
    return tx.enquiry.create({
      data: {
        ...base(input, meta),
        enquiryCode,
        type: "EXCHANGE",
        message: input.message ?? null,
        vehicleId: desiredVehicleId,
        exchangeLead: {
          create: {
            currentMake: input.currentMake, currentModel: input.currentModel, currentVariant: input.currentVariant ?? null,
            currentYear: input.currentYear ?? null, currentKm: input.currentKm ?? null, currentFuel: input.currentFuel ?? null,
            currentOwners: input.currentOwners ?? null, transmission: input.transmission ?? null, photos, desiredVehicleId,
            desiredVehicleText: input.desiredVehicleText ?? null, expectedValue: input.expectedValue ?? null, additionalBudget: input.additionalBudget ?? null,
          },
        },
      },
    });
  });
}
