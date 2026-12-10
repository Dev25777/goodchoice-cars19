"use client";

import { useActionState } from "react";
import { loginAction } from "../actions-auth";
import { input, label, btnGold } from "@/components/admin/ui";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, null);
  return (
    <form action={action} className="space-y-6">
      <div>
        <label htmlFor="email" className={label}>Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required className={input} />
      </div>
      <div>
        <label htmlFor="password" className={label}>Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={input} />
      </div>
      {state?.error && <p role="alert" className="text-sm text-[#e08a95]">{state.error}</p>}
      <button type="submit" disabled={pending} className={`${btnGold} w-full py-3.5`}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
