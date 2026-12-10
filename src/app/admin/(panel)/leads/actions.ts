"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { audit, checkPermission, denied, requireUser, type ActionState } from "@/lib/admin";
import { can } from "@/lib/rbac";
import { leadScope } from "@/lib/admin-leads";
import { ENQUIRY_TYPE_LABELS, LEAD_SOURCE_LABELS, LEAD_STATUS_LABELS } from "@/lib/labels";
import { nextEnquiryCode } from "@/lib/leads";
import { normalisePhone } from "@/lib/validation";

const updateSchema = z.object({
  id: z.string().min(1),
  status: z.enum(Object.keys(LEAD_STATUS_LABELS) as [keyof typeof LEAD_STATUS_LABELS]),
  assignedToId: z.string().optional(),
  followUpAt: z.string().optional(),
  note: z.string().trim().max(2000).optional(),
});

export async function updateLead(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await checkPermission("leads.write");
  if (!user) return denied;
  const parsed = updateSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { ok: false, message: "Please check the form." };
  const { id, status, assignedToId, followUpAt, note } = parsed.data;
  const lead = await prisma.enquiry.findFirst({ where: { id, ...leadScope(user) } });
  if (!lead) return denied;

  const data: { status: typeof status; followUpAt: Date | null; assignedToId?: string | null } = {
    status,
    followUpAt: followUpAt ? new Date(`${followUpAt}T10:00:00+05:30`) : null,
  };
  if (assignedToId !== undefined) {
    const target = assignedToId || null;
    const selfAssign = target === user.id && !lead.assignedToId;
    if (target !== lead.assignedToId) {
      if (!can(user.role, "leads.assign") && !selfAssign) return { ok: false, message: "Only managers can reassign leads." };
      data.assignedToId = target;
    }
  }
  await prisma.$transaction([
    prisma.enquiry.update({ where: { id }, data }),
    ...(note || status !== lead.status || data.followUpAt?.getTime() !== lead.followUpAt?.getTime()
      ? [prisma.enquiryFollowup.create({ data: { enquiryId: id, authorId: user.id, note: note || `Status: ${LEAD_STATUS_LABELS[status]}`, statusFrom: lead.status, statusTo: status, nextFollowUpAt: data.followUpAt } })]
      : []),
  ]);
  await audit(user, "lead.update", "enquiry", id, { from: lead.status, to: status, assignedToId: data.assignedToId ?? undefined });
  revalidatePath(`/admin/leads/${id}`);
  revalidatePath("/admin/leads");
  return { ok: true, message: "Lead updated." };
}

const manualSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().transform((s, ctx) => normalisePhone(s) ?? (ctx.addIssue({ code: "custom", message: "Invalid mobile number" }), z.NEVER)),
  email: z.union([z.literal(""), z.email()]).optional(),
  type: z.enum(Object.keys(ENQUIRY_TYPE_LABELS) as [keyof typeof ENQUIRY_TYPE_LABELS]),
  source: z.enum(Object.keys(LEAD_SOURCE_LABELS) as [keyof typeof LEAD_SOURCE_LABELS]),
  vehicleId: z.string().optional(),
  message: z.string().trim().max(2000).optional(),
});

/** Record a phone, walk-in or social lead by hand. */
export async function createManualLead(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await checkPermission("leads.write");
  if (!user) return denied;
  const parsed = manualSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { ok: false, message: "Please check the form.", errors: z.flattenError(parsed.error).fieldErrors };
  const d = parsed.data;
  const e = await prisma.$transaction(async (tx) =>
    tx.enquiry.create({
      data: {
        enquiryCode: await nextEnquiryCode(d.type, tx), type: d.type, source: d.source, name: d.name, phone: d.phone, email: d.email || null,
        message: d.message || null, vehicleId: d.vehicleId || null, assignedToId: user.id, consentContact: true,
      },
    }),
  );
  await audit(user, "lead.create_manual", "enquiry", e.id, { code: e.enquiryCode });
  redirect(`/admin/leads/${e.id}`);
}

export async function archiveLead(fd: FormData) {
  const user = await requireUser();
  if (!can(user.role, "leads.assign")) return;
  const id = String(fd.get("id"));
  await prisma.enquiry.update({ where: { id }, data: { deletedAt: new Date() } });
  await audit(user, "lead.archive", "enquiry", id);
  redirect("/admin/leads");
}

export async function markNotificationsRead() {
  const user = await requireUser();
  if (!can(user.role, "leads.read_all")) return;
  await prisma.notification.updateMany({ where: { channel: "DASHBOARD", readAt: null }, data: { readAt: new Date() } });
  revalidatePath("/admin", "layout");
}
