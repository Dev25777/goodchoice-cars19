"use client";

import { useActionState } from "react";
import { changeOwnPassword, createUser, resetPassword } from "./actions";
import { F, keepValues, Message, SelectInput, Submit, TextInput } from "@/components/admin/form";
import { ROLE_LABELS } from "@/lib/labels";

export function CreateUserForm() {
  const [state, action, pending] = useActionState(createUser, null);
  const e = (k: string) => state?.errors?.[k];
  return (
    <form onSubmit={keepValues(action)} className="grid gap-4 sm:grid-cols-2">
      <F label="Name" name="name" error={e("name")}><TextInput name="name" required /></F>
      <F label="Email" name="email" error={e("email")}><TextInput name="email" type="email" required /></F>
      <F label="Phone" name="phone"><TextInput name="phone" /></F>
      <F label="Role" name="role"><SelectInput name="role" defaultValue="SALES_EXECUTIVE">{Object.entries(ROLE_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</SelectInput></F>
      <F label="Temporary password" name="password" error={e("password")} className="sm:col-span-2" hint="10+ characters with a letter and a number"><TextInput name="password" type="text" autoComplete="new-password" required /></F>
      <div className="flex items-center gap-4 sm:col-span-2"><Submit pending={pending}>Add member</Submit><Message state={state} /></div>
    </form>
  );
}

export function ResetPasswordForm({ id }: { id: string }) {
  const [state, action] = useActionState(resetPassword, null);
  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="id" value={id} />
      <TextInput name="password" type="text" placeholder="New temporary password" autoComplete="new-password" />
      <Submit>Reset</Submit>
      <Message state={state} />
    </form>
  );
}

export function ChangePasswordForm() {
  const [state, action] = useActionState(changeOwnPassword, null);
  return (
    <form action={action} className="grid max-w-sm gap-4">
      <F label="Current password" name="current"><TextInput name="current" type="password" autoComplete="current-password" required /></F>
      <F label="New password" name="password" hint="10+ characters with a letter and a number"><TextInput name="password" type="password" autoComplete="new-password" required /></F>
      <F label="Confirm new password" name="confirm"><TextInput name="confirm" type="password" autoComplete="new-password" required /></F>
      <Submit>Change password</Submit>
      <Message state={state} />
    </form>
  );
}
