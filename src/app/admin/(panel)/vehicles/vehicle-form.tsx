"use client";

import { useActionState } from "react";
import { saveVehicle } from "./actions";
import { Check, F, keepValues, Message, SelectInput, Submit, TextArea, TextInput } from "@/components/admin/form";
import { BODY_LABELS, FUEL_LABELS, STATUS_LABELS, TRANSMISSION_LABELS } from "@/lib/labels";

export type VehicleFormValues = Partial<Record<string, string | number | boolean | null>>;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t border-line pt-6">
      <legend className="pr-4 text-[0.66rem] font-semibold tracking-[0.22em] text-gold uppercase">{title}</legend>
      <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">{children}</div>
    </fieldset>
  );
}

export function VehicleForm({ values = {}, canPublish, canFeature }: { values?: VehicleFormValues; canPublish: boolean; canFeature: boolean }) {
  const [state, action, pending] = useActionState(saveVehicle, null);
  const v = (k: string) => (values[k] == null ? "" : String(values[k]));
  const e = (k: string) => state?.errors?.[k];
  const years = Array.from({ length: 40 }, (_, i) => new Date().getFullYear() - i);
  return (
    <form onSubmit={keepValues(action)} className="space-y-10">
      {values.id && <input type="hidden" name="id" value={String(values.id)} />}
      <Section title="Identity">
        <F label="Make *" name="make" error={e("make")}><TextInput name="make" defaultValue={v("make")} required list="makes" /></F>
        <F label="Model *" name="model" error={e("model")}><TextInput name="model" defaultValue={v("model")} required /></F>
        <F label="Variant" name="variant"><TextInput name="variant" defaultValue={v("variant")} /></F>
        <F label="Body type" name="bodyType"><SelectInput name="bodyType" defaultValue={v("bodyType")}><option value="">—</option>{Object.entries(BODY_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</SelectInput></F>
        <datalist id="makes">{["Maruti Suzuki", "Hyundai", "Tata", "Mahindra", "Kia", "Honda", "Toyota", "Renault", "Nissan", "Volkswagen", "Skoda", "MG", "Ford", "Jeep", "Mercedes-Benz", "BMW", "Audi", "Volvo", "Jaguar", "Land Rover", "Lexus"].map((m) => <option key={m} value={m} />)}</datalist>
      </Section>
      <Section title="Registration & history">
        <F label="Manufacturing year" name="manufacturingYear"><SelectInput name="manufacturingYear" defaultValue={v("manufacturingYear")}><option value="">—</option>{years.map((y) => <option key={y}>{y}</option>)}</SelectInput></F>
        <F label="Registration year" name="registrationYear"><SelectInput name="registrationYear" defaultValue={v("registrationYear")}><option value="">—</option>{years.map((y) => <option key={y}>{y}</option>)}</SelectInput></F>
        <F label="Registration state" name="registrationState"><TextInput name="registrationState" defaultValue={v("registrationState")} placeholder="KA" /></F>
        <F label="Registration number (internal)" name="registrationNumber" hint="Never shown on the website"><TextInput name="registrationNumber" defaultValue={v("registrationNumber")} /></F>
        <F label="Kilometres" name="kmDriven" error={e("kmDriven")}><TextInput name="kmDriven" inputMode="numeric" defaultValue={v("kmDriven")} /></F>
        <F label="Number of owners" name="ownerCount"><TextInput name="ownerCount" inputMode="numeric" defaultValue={v("ownerCount")} /></F>
        <F label="Registration valid till" name="registrationValidTill"><TextInput name="registrationValidTill" type="date" defaultValue={v("registrationValidTill")} /></F>
        <div className="flex items-end pb-2"><Check name="rcVerified" label="RC checked by our team" defaultChecked={!!values.rcVerified} /></div>
      </Section>
      <Section title="Specification">
        <F label="Fuel" name="fuelType"><SelectInput name="fuelType" defaultValue={v("fuelType")}><option value="">—</option>{Object.entries(FUEL_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</SelectInput></F>
        <F label="Transmission" name="transmission"><SelectInput name="transmission" defaultValue={v("transmission")}><option value="">—</option>{Object.entries(TRANSMISSION_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</SelectInput></F>
        <F label="Engine (cc)" name="engineCc"><TextInput name="engineCc" inputMode="numeric" defaultValue={v("engineCc")} /></F>
        <F label="Location" name="location"><TextInput name="location" defaultValue={v("location") || "Belagavi"} /></F>
        <F label="Exterior colour" name="exteriorColour"><TextInput name="exteriorColour" defaultValue={v("exteriorColour")} /></F>
        <F label="Interior colour" name="interiorColour"><TextInput name="interiorColour" defaultValue={v("interiorColour")} /></F>
        <F label="Insurance type" name="insuranceType"><TextInput name="insuranceType" defaultValue={v("insuranceType")} placeholder="Comprehensive / Third party" /></F>
        <F label="Insurance valid till" name="insuranceValidTill"><TextInput name="insuranceValidTill" type="date" defaultValue={v("insuranceValidTill")} /></F>
      </Section>
      <Section title="Price & visibility">
        <F label="Asking price (₹)" name="price" hint="Leave empty to show “Price on request”" error={e("price")}><TextInput name="price" inputMode="numeric" defaultValue={v("price")} /></F>
        <F label="Negotiable" name="negotiable"><SelectInput name="negotiable" defaultValue={values.negotiable == null ? "" : String(values.negotiable)}><option value="">Not stated</option><option value="true">Yes</option><option value="false">No</option></SelectInput></F>
        <F label="Status" name="status"><SelectInput name="status" defaultValue={v("status") || "COMING_SOON"} disabled={!canPublish}>{Object.entries(STATUS_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</SelectInput></F>
        <div className="flex flex-col justify-end gap-2 pb-1">
          <Check name="isPublished" label="Published on website" defaultChecked={!!values.isPublished} disabled={!canPublish} />
          <Check name="isFeatured" label="Featured" defaultChecked={!!values.isFeatured} disabled={!canFeature} />
          <Check name="isLuxury" label="Luxury collection" defaultChecked={!!values.isLuxury} />
          <Check name="isSample" label="Sample listing (unverified)" defaultChecked={!!values.isSample} />
        </div>
      </Section>
      {!canPublish && (
        <>
          {values.status && <input type="hidden" name="status" value={String(values.status)} />}
          {values.isPublished && <input type="hidden" name="isPublished" value="true" />}
        </>
      )}
      {!canFeature && values.isFeatured && <input type="hidden" name="isFeatured" value="true" />}
      <fieldset className="border-t border-line pt-6">
        <legend className="pr-4 text-[0.66rem] font-semibold tracking-[0.22em] text-gold uppercase">Description & disclosures</legend>
        <div className="mt-4 grid gap-5 lg:grid-cols-2">
          <F label="Description" name="description"><TextArea name="description" defaultValue={v("description")} rows={5} /></F>
          <F label="Highlights" name="highlights" hint="One per line"><TextArea name="highlights" defaultValue={v("highlights")} rows={5} /></F>
          <F label="Features" name="features" hint="One per line, optionally “Group: Feature” — e.g. Safety: 6 airbags"><TextArea name="features" defaultValue={v("features")} rows={5} /></F>
          <F label="Video URLs" name="videos" hint="One https link per line (YouTube or direct MP4)"><TextArea name="videos" defaultValue={v("videos")} rows={5} /></F>
          <F label="Condition notes" name="condition"><TextArea name="condition" defaultValue={v("condition")} /></F>
          <F label="Service history" name="serviceHistory" hint="Shown publicly as documented service history"><TextArea name="serviceHistory" defaultValue={v("serviceHistory")} /></F>
          <F label="Accident history declaration" name="accidentDeclaration"><TextArea name="accidentDeclaration" defaultValue={v("accidentDeclaration")} /></F>
          <F label="Known defects / disclosures" name="knownDefects"><TextArea name="knownDefects" defaultValue={v("knownDefects")} /></F>
        </div>
      </fieldset>
      <fieldset className="border-t border-line pt-6">
        <legend className="pr-4 text-[0.66rem] font-semibold tracking-[0.22em] text-gold uppercase">SEO (optional)</legend>
        <div className="mt-4 grid gap-5 lg:grid-cols-2">
          <F label="SEO title" name="seoTitle" hint="Defaults to “[Year Make Model Variant] for sale in Belagavi”"><TextInput name="seoTitle" defaultValue={v("seoTitle")} maxLength={120} /></F>
          <F label="SEO description" name="seoDescription"><TextInput name="seoDescription" defaultValue={v("seoDescription")} maxLength={300} /></F>
        </div>
      </fieldset>
      <div className="sticky bottom-0 -mx-1 flex items-center gap-4 border-t border-line bg-obsidian/95 px-1 py-4 backdrop-blur">
        <Submit pending={pending}>{values.id ? "Save changes" : "Create vehicle"}</Submit>
        <Message state={state} />
      </div>
    </form>
  );
}
