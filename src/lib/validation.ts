import { z } from "zod";
import { ENQUIRY_TYPE_LABELS, FUEL_LABELS, TRANSMISSION_LABELS } from "./labels";

/** Normalise an Indian mobile number to 10 digits. */
export function normalisePhone(input: string): string | null {
  let d = input.replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}

const clean = (max: number) => z.string().trim().max(max).transform((s) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ""));
const optStr = (max: number) => z.preprocess((v) => (v === "" || v == null ? undefined : v), clean(max).optional());
const phone = z.string().transform((s, ctx) => {
  const p = normalisePhone(s);
  if (!p) {
    ctx.addIssue({ code: "custom", message: "Please enter a valid 10-digit Indian mobile number." });
    return z.NEVER;
  }
  return p;
});
const optPhone = z.preprocess((v) => (v === "" || v == null ? undefined : v), phone.optional());
const optEmail = z.preprocess((v) => (v === "" || v == null ? undefined : v), z.email("Please enter a valid email address.").max(120).optional());
const bool = z.preprocess((v) => v === true || v === "true" || v === "on", z.boolean());
const optInt = (min: number, max: number) =>
  z.preprocess((v) => (v === "" || v == null ? undefined : typeof v === "string" ? Number(v.replace(/[,\s₹]/g, "")) : v), z.number().int().min(min).max(max).optional());
const optDate = z.preprocess((v) => (v === "" || v == null ? undefined : v), z.coerce.date().optional());
const fuel = z.preprocess((v) => (v === "" ? undefined : v), z.enum(Object.keys(FUEL_LABELS) as [keyof typeof FUEL_LABELS]).optional());
const gearbox = z.preprocess((v) => (v === "" ? undefined : v), z.enum(Object.keys(TRANSMISSION_LABELS) as [keyof typeof TRANSMISSION_LABELS]).optional());
const year = optInt(1980, new Date().getFullYear() + 1);

const contact = {
  name: clean(80).pipe(z.string().min(2, "Please tell us your name.")),
  phone,
  whatsapp: optPhone,
  email: optEmail,
  message: optStr(1500),
  consentContact: bool.refine((v) => v, "Please agree to be contacted so we can respond."),
  consentWhatsapp: bool.default(false),
  sourcePage: optStr(200),
  utm_source: optStr(80),
  utm_medium: optStr(80),
  utm_campaign: optStr(80),
};

export const enquirySchema = z.object({
  ...contact,
  type: z.enum(Object.keys(ENQUIRY_TYPE_LABELS) as [keyof typeof ENQUIRY_TYPE_LABELS]).refine((t) => !["SELL", "EXCHANGE"].includes(t), "Use the dedicated form."),
  vehicleId: optStr(40),
  vehicleLabel: optStr(160),
  vehicleText: optStr(160),
  preferredDate: optDate,
  preferredSlot: optStr(40),
  hasLicence: bool.optional(),
  // finance extras (optional, used by /finance)
  vehiclePrice: optInt(0, 50_00_00_000),
  downPayment: optInt(0, 50_00_00_000),
  loanAmount: optInt(0, 50_00_00_000),
  tenureMonths: optInt(6, 120),
  interestRate: z.preprocess((v) => (v === "" || v == null ? undefined : Number(v)), z.number().min(0).max(40).optional()),
  employmentType: optStr(40),
  monthlyIncome: optInt(0, 1_00_00_000),
  city: optStr(60),
});
export type EnquiryInput = z.infer<typeof enquirySchema>;

export const sellSchema = z.object({
  ...contact,
  make: clean(60).pipe(z.string().min(2, "Please enter the car brand.")),
  model: clean(60).pipe(z.string().min(1, "Please enter the model.")),
  variant: optStr(60),
  registrationYear: year,
  manufacturingYear: year,
  kmDriven: optInt(0, 20_00_000),
  fuelType: fuel,
  transmission: gearbox,
  ownerCount: optInt(1, 10),
  insuranceValidTill: optDate,
  expectedPrice: optInt(0, 50_00_00_000),
  city: optStr(60),
});
export type SellInput = z.infer<typeof sellSchema>;

export const exchangeSchema = z.object({
  ...contact,
  currentMake: clean(60).pipe(z.string().min(2, "Please enter your current car's brand.")),
  currentModel: clean(60).pipe(z.string().min(1, "Please enter the model.")),
  currentVariant: optStr(60),
  currentYear: year,
  currentKm: optInt(0, 20_00_000),
  currentFuel: fuel,
  currentOwners: optInt(1, 10),
  transmission: gearbox,
  desiredVehicleId: optStr(40),
  desiredVehicleText: optStr(160),
  expectedValue: optInt(0, 50_00_00_000),
  additionalBudget: optInt(0, 50_00_00_000),
});
export type ExchangeInput = z.infer<typeof exchangeSchema>;

export function fieldErrors(err: z.ZodError) {
  return z.flattenError(err).fieldErrors as Record<string, string[] | undefined>;
}
