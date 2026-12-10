"use client";

import { useFormStatus } from "react-dom";
import { startTransition, type FormEvent, type ReactNode } from "react";
import type { ActionState } from "@/lib/admin-types";
import { btnGold, input, label as labelCls } from "./ui";
import { cn } from "@/lib/utils";

export function Submit({ children, className, pendingText = "Saving…", pending: forced }: { children: ReactNode; className?: string; pendingText?: string; pending?: boolean }) {
  const status = useFormStatus();
  const pending = forced ?? status.pending;
  return (
    <button type="submit" disabled={pending} className={cn(btnGold, className)}>
      {pending ? pendingText : children}
    </button>
  );
}

export function Message({ state }: { state: ActionState }) {
  if (!state?.message) return null;
  return (
    <p role="status" className={cn("border-l-2 px-4 py-2.5 text-sm", state.ok ? "border-emerald-400/60 bg-emerald-400/5 text-emerald-200" : "border-[#e08a95] bg-burgundy/20 text-white/90")}>
      {state.message}
    </p>
  );
}

export function F({ label, name, error, className, children, hint }: { label: string; name: string; error?: string[]; className?: string; children?: ReactNode; hint?: string }) {
  return (
    <div className={className}>
      <label htmlFor={name} className={labelCls}>{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-mist/80">{hint}</p>}
      {error?.[0] && <p className="mt-1 text-xs text-[#e08a95]">{error[0]}</p>}
    </div>
  );
}

export function TextInput({ name, ...rest }: React.ComponentProps<"input"> & { name: string }) {
  return <input id={name} name={name} className={input} {...rest} />;
}
export function SelectInput({ name, children, ...rest }: React.ComponentProps<"select"> & { name: string }) {
  return <select id={name} name={name} className={cn(input, "pr-8")} {...rest}>{children}</select>;
}
export function TextArea({ name, ...rest }: React.ComponentProps<"textarea"> & { name: string }) {
  return <textarea id={name} name={name} className={cn(input, "min-h-28")} {...rest} />;
}
export function Check({ name, label, defaultChecked, disabled }: { name: string; label: string; defaultChecked?: boolean; disabled?: boolean }) {
  return (
    <label className="flex items-center gap-2.5 text-sm text-white/85">
      <input type="checkbox" name={name} value="true" defaultChecked={defaultChecked} disabled={disabled} className="accent-[#C6A66B]" /> {label}
    </label>
  );
}

/** A button that asks for confirmation before submitting its form. */
export function ConfirmButton({ children, message, className }: { children: ReactNode; message: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className} onClick={(e) => { if (!confirm(message)) e.preventDefault(); }}>
      {children}
    </button>
  );
}

/**
 * Submit handler that keeps the user's input on validation errors
 * (React 19 resets uncontrolled forms after a form `action` completes).
 */
export function keepValues(dispatch: (fd: FormData) => void) {
  return (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => dispatch(fd));
  };
}
