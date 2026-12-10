"use client";

import { useActionState } from "react";
import { saveTestimonial } from "../content-actions";
import { Check, F, keepValues, Message, SelectInput, Submit, TextArea, TextInput } from "@/components/admin/form";

type V = { id?: string; authorName?: string; location?: string | null; rating?: number | null; body?: string; source?: string; sourceUrl?: string | null; reviewDate?: string; consentObtained?: boolean; isPublished?: boolean; sortOrder?: number };

export function TestimonialForm({ values = {} }: { values?: V }) {
  const [state, action, pending] = useActionState(saveTestimonial, null);
  return (
    <form onSubmit={keepValues(action)} className="grid gap-4">
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <F label="Name as shown" name="authorName" error={state?.errors?.authorName}><TextInput name="authorName" defaultValue={values.authorName ?? ""} required /></F>
      <div className="grid grid-cols-2 gap-4">
        <F label="Location" name="location"><TextInput name="location" defaultValue={values.location ?? ""} /></F>
        <F label="Rating" name="rating"><SelectInput name="rating" defaultValue={values.rating ?? 5}><option value="">—</option>{[5, 4, 3, 2, 1].map((r) => <option key={r}>{r}</option>)}</SelectInput></F>
      </div>
      <F label="Review text" name="body" error={state?.errors?.body}><TextArea name="body" defaultValue={values.body ?? ""} required rows={5} /></F>
      <div className="grid grid-cols-2 gap-4">
        <F label="Source" name="source"><SelectInput name="source" defaultValue={values.source ?? "GOOGLE"}><option>GOOGLE</option><option>WEBSITE</option><option>FACEBOOK</option><option>IN_PERSON</option></SelectInput></F>
        <F label="Review date" name="reviewDate"><TextInput name="reviewDate" type="date" defaultValue={values.reviewDate ?? ""} /></F>
      </div>
      <F label="Link to review" name="sourceUrl" error={state?.errors?.sourceUrl}><TextInput name="sourceUrl" type="url" defaultValue={values.sourceUrl ?? ""} /></F>
      <F label="Customer photo (with consent only)" name="photo"><input id="photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp" className="block text-sm text-mist" /></F>
      <F label="Order" name="sortOrder"><TextInput name="sortOrder" type="number" defaultValue={values.sortOrder ?? 0} /></F>
      <Check name="consentObtained" label="Customer consented to photo / name use" defaultChecked={values.consentObtained} />
      <Check name="isPublished" label="Published" defaultChecked={values.isPublished ?? true} />
      <div className="flex items-center gap-4"><Submit pending={pending}>Save</Submit><Message state={state} /></div>
    </form>
  );
}
