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

export function SellForm() {
  const { state, result, onSubmit, fieldError } = useLeadSubmit("/api/sell");
  if (state === "done" && result?.ok)
    return <SuccessPanel code={result.enquiryCode} title="Thank you. Your selling enquiry is with our team."><p className="mt-3 text-mist">We’ll review your car’s details and call you to arrange an inspection.</p></SuccessPanel>;
  return (
    <form onSubmit={onSubmit} encType="multipart/form-data" className="relative space-y-14">
      <BotFields />
      <fieldset>
        <Legend n="01">Your car</Legend>
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Brand" name="make" required error={fieldError("make")}><Input name="make" required placeholder="e.g. Hyundai" maxLength={60} /></Field>
          <Field label="Model" name="model" required error={fieldError("model")}><Input name="model" required placeholder="e.g. Creta" maxLength={60} /></Field>
          <Field label="Variant" name="variant"><Input name="variant" placeholder="e.g. 1.5 SX" maxLength={60} /></Field>
          <Field label="Manufacturing year" name="manufacturingYear"><Select name="manufacturingYear" defaultValue=""><option value="">Select</option>{YEARS.map((y) => <option key={y}>{y}</option>)}</Select></Field>
          <Field label="Registration year" name="registrationYear"><Select name="registrationYear" defaultValue=""><option value="">Select</option>{YEARS.map((y) => <option key={y}>{y}</option>)}</Select></Field>
          <Field label="Kilometres driven" name="kmDriven" error={fieldError("kmDriven")}><Input name="kmDriven" inputMode="numeric" placeholder="e.g. 45000" /></Field>
          <Field label="Fuel" name="fuelType"><Select name="fuelType" defaultValue=""><option value="">Select</option>{Object.entries(FUEL_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select></Field>
          <Field label="Transmission" name="transmission"><Select name="transmission" defaultValue=""><option value="">Select</option>{Object.entries(TRANSMISSION_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select></Field>
          <Field label="Number of owners" name="ownerCount"><Select name="ownerCount" defaultValue=""><option value="">Select</option>{[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n === 4 ? "4 or more" : n}</option>)}</Select></Field>
          <Field label="Insurance valid till" name="insuranceValidTill"><Input name="insuranceValidTill" type="date" /></Field>
          <Field label="Expected price (₹)" name="expectedPrice" error={fieldError("expectedPrice")}><Input name="expectedPrice" inputMode="numeric" placeholder="e.g. 650000" /></Field>
          <Field label="City" name="city"><Input name="city" defaultValue="Belagavi" maxLength={60} /></Field>
        </div>
      </fieldset>
      <fieldset>
        <Legend n="02">Photographs</Legend>
        <PhotoInput error={fieldError("photos")} />
      </fieldset>
      <fieldset>
        <Legend n="03">Your details</Legend>
        <div className="grid gap-7 sm:grid-cols-2">
          <Field label="Your name" name="name" required error={fieldError("name")}><Input name="name" autoComplete="name" required maxLength={80} /></Field>
          <Field label="Mobile number" name="phone" required error={fieldError("phone")}><Input name="phone" type="tel" inputMode="tel" autoComplete="tel" required /></Field>
          <Field label="WhatsApp number" name="whatsapp" hint="If different from mobile" error={fieldError("whatsapp")}><Input name="whatsapp" type="tel" inputMode="tel" /></Field>
          <Field label="Email" name="email" error={fieldError("email")}><Input name="email" type="email" autoComplete="email" /></Field>
          <Field label="Additional information" name="message" className="sm:col-span-2"><Textarea name="message" maxLength={1500} placeholder="Service history, accident history, modifications, loan on the car…" /></Field>
        </div>
      </fieldset>
      <div className="space-y-8">
        <Consent />
        <Captcha />
        <FormError result={result} />
        <SubmitButton sending={state === "sending"}>Get a Selling Enquiry</SubmitButton>
      </div>
    </form>
  );
}
