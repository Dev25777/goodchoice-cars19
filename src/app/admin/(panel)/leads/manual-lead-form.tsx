"use client";

import { useActionState } from "react";
import { createManualLead } from "./actions";
import { F, Message, SelectInput, Submit, TextArea, TextInput } from "@/components/admin/form";
import { ENQUIRY_TYPE_LABELS, LEAD_SOURCE_LABELS } from "@/lib/labels";

export function ManualLeadForm({ vehicles }: { vehicles: { id: string; label: string }[] }) {
  const [state, action] = useActionState(createManualLead, null);
  return (
    <form action={action} className="grid gap-5 md:grid-cols-3">
      <F label="Name" name="name" error={state?.errors?.name}><TextInput name="name" required /></F>
      <F label="Mobile" name="phone" error={state?.errors?.phone}><TextInput name="phone" required /></F>
      <F label="Email" name="email" error={state?.errors?.email}><TextInput name="email" type="email" /></F>
      <F label="Type" name="type"><SelectInput name="type" defaultValue="PURCHASE">{Object.entries(ENQUIRY_TYPE_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</SelectInput></F>
      <F label="Source" name="source"><SelectInput name="source" defaultValue="PHONE">{Object.entries(LEAD_SOURCE_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</SelectInput></F>
      <F label="Vehicle" name="vehicleId"><SelectInput name="vehicleId" defaultValue=""><option value="">—</option>{vehicles.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}</SelectInput></F>
      <F label="Notes" name="message" className="md:col-span-3"><TextArea name="message" /></F>
      <div className="flex items-center gap-4 md:col-span-3"><Submit>Create lead</Submit><Message state={state} /></div>
    </form>
  );
}
