import type { Prisma } from "@/generated/prisma/client";
import { can } from "./rbac";
import type { AdminUser } from "./admin";

/** Row-level scope: without leads.read_all a user only sees leads assigned to them or unassigned. */
export function leadScope(user: AdminUser): Prisma.EnquiryWhereInput & { OR?: Prisma.EnquiryWhereInput[] } {
  const base: Prisma.EnquiryWhereInput = { deletedAt: null };
  if (can(user.role, "leads.read_all")) return base;
  return { ...base, OR: [{ assignedToId: user.id }, { assignedToId: null }] };
}

export const LEAD_CATEGORIES = {
  purchase: { label: "Purchase", types: ["PURCHASE"] },
  whatsapp: { label: "WhatsApp", types: ["WHATSAPP"] },
  testdrive: { label: "Test drive & visit", types: ["TEST_DRIVE", "SHOWROOM_VISIT"] },
  sell: { label: "Sell car", types: ["SELL"] },
  exchange: { label: "Exchange", types: ["EXCHANGE"] },
  finance: { label: "Finance", types: ["FINANCE"] },
  general: { label: "General & callbacks", types: ["GENERAL", "CALLBACK", "INSURANCE"] },
} as const;
export type LeadCategory = keyof typeof LEAD_CATEGORIES;
