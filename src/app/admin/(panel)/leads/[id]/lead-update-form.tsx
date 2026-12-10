"use client";

import { useActionState } from "react";
import { updateLead } from "../actions";
import { F, Message, SelectInput, Submit, TextArea, TextInput } from "@/components/admin/form";
import { LEAD_STATUS_LABELS } from "@/lib/labels";

export function LeadUpdateForm({ id, status, assignedToId, followUpAt, team, canAssign, me }: { id: string; status: string; assignedToId: string | null; followUpAt: string; team: { id: string; name: string }[]; canAssign: boolean; me: string }) {
  const [state, action] = useActionState(updateLead, null);
  const options = canAssign ? team : team.filter((t) => t.id === me || t.id === assignedToId);
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="id" value={id} />
      <F label="Status" name="status">
        <SelectInput name="status" defaultValue={status}>{Object.entries(LEAD_STATUS_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</SelectInput>
      </F>
      <F label="Assigned to" name="assignedToId">
        <SelectInput name="assignedToId" defaultValue={assignedToId ?? ""} disabled={!canAssign && !!assignedToId && assignedToId !== me}>
          <option value="">Unassigned</option>
          {options.map((t) => <option key={t.id} value={t.id}>{t.name}{t.id === me ? " (me)" : ""}</option>)}
        </SelectInput>
      </F>
      <F label="Next follow-up" name="followUpAt"><TextInput name="followUpAt" type="date" defaultValue={followUpAt} /></F>
      <F label="Note" name="note"><TextArea name="note" placeholder="What was discussed, next step…" /></F>
      <Submit className="w-full">Save update</Submit>
      <Message state={state} />
    </form>
  );
}
