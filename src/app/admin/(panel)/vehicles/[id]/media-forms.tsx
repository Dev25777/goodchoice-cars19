"use client";

import { useActionState, useRef } from "react";
import { saveInspection, uploadDocument, uploadImages } from "../actions";
import { Check, F, Message, SelectInput, Submit, TextArea, TextInput } from "@/components/admin/form";
import { DOC_TYPE_LABELS, IMAGE_CATEGORY_LABELS } from "@/lib/labels";

export function ImageUpload({ vehicleId }: { vehicleId: string }) {
  const [state, action] = useActionState(uploadImages, null);
  const ref = useRef<HTMLFormElement>(null);
  return (
    <form ref={ref} action={action} className="flex flex-wrap items-end gap-4">
      <input type="hidden" name="vehicleId" value={vehicleId} />
      <F label="Photos (JPG, PNG, WebP · up to 15 MB each)" name="images" className="min-w-64 flex-1">
        <input id="images" name="images" type="file" multiple accept="image/jpeg,image/png,image/webp" className="block w-full text-sm text-mist file:mr-4 file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-xs file:tracking-[0.14em] file:text-white file:uppercase" />
      </F>
      <F label="Category" name="category">
        <SelectInput name="category" defaultValue="EXTERIOR">{Object.entries(IMAGE_CATEGORY_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</SelectInput>
      </F>
      <Submit pendingText="Uploading…">Upload</Submit>
      <div className="w-full"><Message state={state} /></div>
    </form>
  );
}

export function DocumentUpload({ vehicleId }: { vehicleId: string }) {
  const [state, action] = useActionState(uploadDocument, null);
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <input type="hidden" name="vehicleId" value={vehicleId} />
      <F label="Type" name="type"><SelectInput name="type" defaultValue="RC">{Object.entries(DOC_TYPE_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</SelectInput></F>
      <F label="Title" name="title"><TextInput name="title" required placeholder="e.g. RC copy (front)" /></F>
      <F label="File (PDF or image)" name="file" className="sm:col-span-2"><input id="file" name="file" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" className="block w-full text-sm text-mist" /></F>
      <div className="flex flex-wrap gap-6 sm:col-span-2">
        <Check name="verified" label="I have checked this document" />
        <Check name="isPublic" label="Customers may view this file" />
      </div>
      <div className="flex items-center gap-4 sm:col-span-2"><Submit pendingText="Uploading…">Add document</Submit><Message state={state} /></div>
    </form>
  );
}

export function InspectionForm({ vehicleId, values }: { vehicleId: string; values: { completed: boolean; inspectedAt: string; inspectorName: string; summary: string; isPublic: boolean; reportUrl: string | null } }) {
  const [state, action] = useActionState(saveInspection, null);
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <input type="hidden" name="vehicleId" value={vehicleId} />
      <F label="Inspection date" name="inspectedAt"><TextInput name="inspectedAt" type="date" defaultValue={values.inspectedAt} /></F>
      <F label="Inspected by" name="inspectorName"><TextInput name="inspectorName" defaultValue={values.inspectorName} /></F>
      <F label="Summary of findings" name="summary" className="sm:col-span-2"><TextArea name="summary" defaultValue={values.summary} /></F>
      <F label="Report (PDF or image)" name="report" className="sm:col-span-2" hint={values.reportUrl ? "A report is attached. Uploading replaces it." : undefined}>
        <input id="report" name="report" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" className="block w-full text-sm text-mist" />
      </F>
      <div className="flex flex-wrap gap-6 sm:col-span-2">
        <Check name="completed" label="Inspection completed" defaultChecked={values.completed} />
        <Check name="isPublic" label="Show on website (completed inspections only)" defaultChecked={values.isPublic} />
      </div>
      <div className="flex items-center gap-4 sm:col-span-2"><Submit>Save inspection</Submit><Message state={state} /></div>
    </form>
  );
}
