"use client";

import type { EType } from "@/lib/labels";
import { BotFields, Captcha, Consent, Field, FormError, Input, Select, SubmitButton, SuccessPanel, Textarea, useLeadSubmit } from "./form-kit";

type Extra = "email" | "whatsapp" | "date" | "slot" | "licence" | "message" | "vehicleText";

export const SLOTS = ["Morning (9 – 12)", "Afternoon (12 – 4)", "Evening (4 – 8)"];

export function EnquiryForm({
  type,
  vehicleId,
  vehicleLabel,
  fields = ["email", "message"],
  submitLabel = "Send enquiry",
  messagePlaceholder,
  compact,
}: {
  type: EType;
  vehicleId?: string;
  vehicleLabel?: string;
  fields?: Extra[];
  submitLabel?: string;
  messagePlaceholder?: string;
  compact?: boolean;
}) {
  const { state, result, onSubmit, fieldError } = useLeadSubmit("/api/enquiries", { type, vehicleId: vehicleId?.startsWith("sample-") ? undefined : vehicleId, vehicleLabel });
  if (state === "done" && result?.ok) return <SuccessPanel code={result.enquiryCode} />;
  const today = new Date().toISOString().slice(0, 10);
  const has = (f: Extra) => fields.includes(f);
  return (
    <form onSubmit={onSubmit} noValidate={false} className="relative space-y-7">
      <BotFields />
      <div className={compact ? "grid gap-7" : "grid gap-7 sm:grid-cols-2"}>
        <Field label="Your name" name="name" required error={fieldError("name")}>
          <Input name="name" autoComplete="name" required maxLength={80} />
        </Field>
        <Field label="Mobile number" name="phone" required error={fieldError("phone")}>
          <Input name="phone" type="tel" inputMode="tel" autoComplete="tel" required placeholder="10-digit mobile" pattern="[0-9+\s\-]{10,16}" />
        </Field>
        {has("whatsapp") && (
          <Field label="WhatsApp number" name="whatsapp" hint="If different from mobile" error={fieldError("whatsapp")}>
            <Input name="whatsapp" type="tel" inputMode="tel" />
          </Field>
        )}
        {has("email") && (
          <Field label="Email" name="email" error={fieldError("email")}>
            <Input name="email" type="email" autoComplete="email" />
          </Field>
        )}
        {has("vehicleText") && (
          <Field label="Car you’re interested in" name="vehicleText" className={compact ? "" : "sm:col-span-2"}>
            <Input name="vehicleText" placeholder="e.g. Hyundai Creta, 2019 or newer" maxLength={120} />
          </Field>
        )}
        {has("date") && (
          <Field label="Preferred date" name="preferredDate" required error={fieldError("preferredDate")}>
            <Input name="preferredDate" type="date" min={today} required />
          </Field>
        )}
        {has("slot") && (
          <Field label="Preferred time" name="preferredSlot">
            <Select name="preferredSlot" defaultValue={SLOTS[0]}>
              {SLOTS.map((s) => <option key={s}>{s}</option>)}
            </Select>
          </Field>
        )}
      </div>
      {has("licence") && (
        <label className="flex items-center gap-3 text-sm text-mist">
          <input type="checkbox" name="hasLicence" value="true" className="accent-[#C6A66B]" /> I hold a valid driving licence
        </label>
      )}
      {has("message") && (
        <Field label="Message" name="message">
          <Textarea name="message" maxLength={1500} placeholder={messagePlaceholder} />
        </Field>
      )}
      <Consent />
      <Captcha />
      <FormError result={result} />
      <SubmitButton sending={state === "sending"}>{submitLabel}</SubmitButton>
    </form>
  );
}
