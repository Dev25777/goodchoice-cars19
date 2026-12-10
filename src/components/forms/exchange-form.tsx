"use client";

import { FUEL_LABELS, TRANSMISSION_LABELS } from "@/lib/labels";
import { BotFields, Captcha, Consent, Field, FormError, Input, Select, SubmitButton, SuccessPanel, Textarea, useLeadSubmit } from "./form-kit";
import { PhotoInput } from "./photo-input";

const YEARS = Array.from({ length: 30 }, (_, i) => new Date().getFullYear() - i);

function Legend({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <legend className="mb-8 flex items-baseline gap-4">
      <span className="font-serif text-xl text-gold italic">{n}</span>
      <span className="text-[0.7rem] font-semibold tracking-[0.24em] text-white uppercase">{children}</span>
    </legend>
  );
}

export function ExchangeForm({ vehicles, preselect }: { vehicles: { id: string; label: string }[]; preselect?: string }) {
  const { state, result, onSubmit, fieldError } = useLeadSubmit("/api/exchange");
  if (state === "done" && result?.ok)
    return <SuccessPanel code={result.enquiryCode} title="Thank you. Your exchange request is with our team."><p className="mt-3 text-mist">We’ll call you to evaluate your car and talk through the car you’d like next.</p></SuccessPanel>;
  return (
    <form onSubmit={onSubmit} encType="multipart/form-data" className="relative space-y-14">
      <BotFields />
      <fieldset>
        <Legend n="01">Your current car</Legend>
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Brand" name="currentMake" required error={fieldError("currentMake")}><Input name="currentMake" required maxLength={60} /></Field>
          <Field label="Model" name="currentModel" required error={fieldError("currentModel")}><Input name="currentModel" required maxLength={60} /></Field>
          <Field label="Variant" name="currentVariant"><Input name="currentVariant" maxLength={60} /></Field>
          <Field label="Year" name="currentYear"><Select name="currentYear" defaultValue=""><option value="">Select</option>{YEARS.map((y) => <option key={y}>{y}</option>)}</Select></Field>
          <Field label="Kilometres" name="currentKm"><Input name="currentKm" inputMode="numeric" /></Field>
          <Field label="Fuel" name="currentFuel"><Select name="currentFuel" defaultValue=""><option value="">Select</option>{Object.entries(FUEL_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select></Field>
          <Field label="Transmission" name="transmission"><Select name="transmission" defaultValue=""><option value="">Select</option>{Object.entries(TRANSMISSION_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select></Field>
          <Field label="Owners" name="currentOwners"><Select name="currentOwners" defaultValue=""><option value="">Select</option>{[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n === 4 ? "4 or more" : n}</option>)}</Select></Field>
          <Field label="Expected exchange value (₹)" name="expectedValue"><Input name="expectedValue" inputMode="numeric" /></Field>
        </div>
        <div className="mt-8"><PhotoInput error={fieldError("photos")} /></div>
      </fieldset>
      <fieldset>
        <Legend n="02">The car you want</Legend>
        <div className="grid gap-7 sm:grid-cols-2">
          <Field label="From our showroom" name="desiredVehicleId">
            <Select name="desiredVehicleId" defaultValue={preselect ?? ""}>
              <option value="">Not decided yet</option>
              {vehicles.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
            </Select>
          </Field>
          <Field label="Or describe it" name="desiredVehicleText"><Input name="desiredVehicleText" placeholder="e.g. Automatic SUV, 2020 or newer" maxLength={160} /></Field>
          <Field label="Additional budget (₹)" name="additionalBudget" hint="What you’re comfortable adding on top of your car’s value"><Input name="additionalBudget" inputMode="numeric" /></Field>
        </div>
      </fieldset>
      <fieldset>
        <Legend n="03">Your details</Legend>
        <div className="grid gap-7 sm:grid-cols-2">
          <Field label="Your name" name="name" required error={fieldError("name")}><Input name="name" autoComplete="name" required maxLength={80} /></Field>
          <Field label="Mobile number" name="phone" required error={fieldError("phone")}><Input name="phone" type="tel" inputMode="tel" autoComplete="tel" required /></Field>
          <Field label="WhatsApp number" name="whatsapp" hint="If different from mobile"><Input name="whatsapp" type="tel" inputMode="tel" /></Field>
          <Field label="Email" name="email" error={fieldError("email")}><Input name="email" type="email" autoComplete="email" /></Field>
          <Field label="Anything else" name="message" className="sm:col-span-2"><Textarea name="message" maxLength={1500} /></Field>
        </div>
      </fieldset>
      <div className="space-y-8">
        <Consent />
        <Captcha />
        <FormError result={result} />
        <SubmitButton sending={state === "sending"}>Request an exchange evaluation</SubmitButton>
      </div>
    </form>
  );
}
