import "server-only";
import { prisma } from "./db";
import { ENQUIRY_TYPE_LABELS, type EType } from "./labels";
import { getSettings } from "./data/content";
import { SITE_URL } from "@/config/site";

/**
 * Notification hooks. Every channel is optional and controlled by env:
 *   Email     — RESEND_API_KEY (preferred) or SMTP_HOST/SMTP_USER/SMTP_PASS
 *   WhatsApp  — WHATSAPP_TOKEN + WHATSAPP_PHONE_NUMBER_ID (Meta WhatsApp Cloud API)
 * Unconfigured channels are recorded as SKIPPED so the admin can see what happened.
 * Customer WhatsApp messages are only sent with recorded consent and an approved template.
 */

type SendResult = { status: "SENT" | "FAILED" | "SKIPPED"; error?: string };

export async function sendEmail(to: string, subject: string, text: string, html?: string): Promise<SendResult> {
  const from = process.env.EMAIL_FROM ?? "Good Choice Cars <no-reply@goodchoicecars.in>";
  try {
    if (process.env.RESEND_API_KEY) {
      const { Resend } = await import("resend");
      const r = await new Resend(process.env.RESEND_API_KEY).emails.send({ from, to, subject, text, html: html ?? undefined });
      if (r.error) return { status: "FAILED", error: r.error.message };
      return { status: "SENT" };
    }
    if (process.env.SMTP_HOST) {
      const nodemailer = await import("nodemailer");
      const t = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT ?? 587),
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
      });
      await t.sendMail({ from, to, subject, text, html });
      return { status: "SENT" };
    }
    return { status: "SKIPPED", error: "No email provider configured" };
  } catch (e) {
    return { status: "FAILED", error: (e as Error).message.slice(0, 500) };
  }
}

/** WhatsApp Cloud API template message. `to` is a 10-digit Indian number. */
export async function sendWhatsAppTemplate(to: string, template: string | undefined, params: string[]): Promise<SendResult> {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneId || !template) return { status: "SKIPPED", error: "WhatsApp Cloud API not configured" };
  try {
    const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: `91${to.replace(/\D/g, "").slice(-10)}`,
        type: "template",
        template: {
          name: template,
          language: { code: process.env.WHATSAPP_TEMPLATE_LANG ?? "en" },
          components: [{ type: "body", parameters: params.map((text) => ({ type: "text", text: text.slice(0, 200) })) }],
        },
      }),
    });
    if (!res.ok) return { status: "FAILED", error: `${res.status} ${(await res.text()).slice(0, 300)}` };
    return { status: "SENT" };
  } catch (e) {
    return { status: "FAILED", error: (e as Error).message };
  }
}

async function record(enquiryId: string, channel: "DASHBOARD" | "EMAIL" | "WHATSAPP", type: string, title: string, body: string, recipient: string | null, r: SendResult) {
  await prisma.notification.create({ data: { enquiryId, channel, type, title, body, recipient, status: r.status, error: r.error ?? null } });
}

const CUSTOMER_ACK: Partial<Record<EType, string>> = {
  TEST_DRIVE: "We've received your test-drive request",
  SHOWROOM_VISIT: "We've received your showroom visit request",
  CALLBACK: "We'll call you back shortly",
};

/** Fan out notifications for a newly created lead. Never throws. */
export async function notifyNewLead(enquiryId: string) {
  try {
    const e = await prisma.enquiry.findUnique({ where: { id: enquiryId }, include: { vehicle: { select: { make: true, model: true, variant: true, stockCode: true } } } });
    if (!e) return;
    const { business } = await getSettings();
    const typeLabel = ENQUIRY_TYPE_LABELS[e.type as EType];
    const vehicle = e.vehicle ? `${e.vehicle.make} ${e.vehicle.model}${e.vehicle.variant ? ` ${e.vehicle.variant}` : ""} (${e.vehicle.stockCode})` : null;
    const title = `New ${typeLabel.toLowerCase()} enquiry · ${e.enquiryCode}`;
    const summary = [`${e.name} · ${e.phone}${e.email ? ` · ${e.email}` : ""}`, vehicle && `Vehicle: ${vehicle}`, e.message].filter(Boolean).join("\n");
    const adminUrl = `${SITE_URL}/admin/leads/${e.id}`;

    // 1. Admin dashboard (always)
    await record(e.id, "DASHBOARD", "enquiry.created", title, summary, null, { status: "SENT" });

    // 2. Admin email
    const adminTo = process.env.ADMIN_NOTIFY_EMAIL ?? business.email;
    await record(e.id, "EMAIL", "enquiry.admin", title, summary, adminTo, await sendEmail(adminTo, title, `${summary}\n\nOpen in admin: ${adminUrl}`));

    // 3. Admin WhatsApp alert (template with code, type, customer name)
    const adminWa = process.env.WHATSAPP_ADMIN_NUMBER;
    if (adminWa) await record(e.id, "WHATSAPP", "enquiry.admin", title, summary, adminWa, await sendWhatsAppTemplate(adminWa, process.env.WHATSAPP_TEMPLATE_ADMIN_ALERT, [e.enquiryCode, typeLabel, e.name]));

    // 4. Customer acknowledgement
    const ackTitle = CUSTOMER_ACK[e.type as EType] ?? "We've received your enquiry";
    const ackBody = `Hello ${e.name},\n\n${ackTitle}. Your enquiry ID is ${e.enquiryCode}.${vehicle ? `\nVehicle: ${vehicle}` : ""}\n\nOur team will contact you during showroom hours (${business.hours.summary}).\n\n${business.legalName}\n${business.address.line1}, ${business.address.line2}, ${business.address.city}\n${business.phoneDisplay}`;
    if (e.email) await record(e.id, "EMAIL", "enquiry.ack", `${ackTitle} · ${e.enquiryCode}`, ackBody, e.email, await sendEmail(e.email, `${ackTitle} — ${e.enquiryCode}`, ackBody));
    if (e.consentWhatsapp) {
      const to = e.whatsapp ?? e.phone;
      await record(e.id, "WHATSAPP", "enquiry.ack", ackTitle, ackBody, to, await sendWhatsAppTemplate(to, process.env.WHATSAPP_TEMPLATE_ACK, [e.name, e.enquiryCode]));
    }
  } catch (err) {
    console.error("[notify] failed for enquiry", enquiryId, err);
  }
}
