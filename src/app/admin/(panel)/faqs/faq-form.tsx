"use client";

import { useActionState } from "react";
import { saveFaq } from "../content-actions";
import { Check, F, keepValues, Message, Submit, TextArea, TextInput } from "@/components/admin/form";

export function FaqForm({ values }: { values?: { id: string; question: string; answer: string; category: string; sortOrder: number; isPublished: boolean } }) {
  const [state, action, pending] = useActionState(saveFaq, null);
  return (
    <form onSubmit={keepValues(action)} className="grid gap-4">
      {values && <input type="hidden" name="id" value={values.id} />}
      <F label="Question" name="question" error={state?.errors?.question}><TextInput name="question" defaultValue={values?.question} required /></F>
      <F label="Answer" name="answer" error={state?.errors?.answer}><TextArea name="answer" defaultValue={values?.answer} required rows={4} /></F>
      <div className="grid grid-cols-2 gap-4">
        <F label="Category" name="category"><TextInput name="category" defaultValue={values?.category ?? "General"} list="faq-cats" /></F>
        <F label="Order" name="sortOrder"><TextInput name="sortOrder" type="number" defaultValue={values?.sortOrder ?? 0} /></F>
      </div>
      <datalist id="faq-cats"><option value="Buying" /><option value="Selling" /><option value="Exchange" /><option value="Finance" /><option value="Insurance" /><option value="Visiting" /></datalist>
      <Check name="isPublished" label="Published" defaultChecked={values?.isPublished ?? true} />
      <div className="flex items-center gap-4"><Submit pending={pending}>Save</Submit><Message state={state} /></div>
    </form>
  );
}
