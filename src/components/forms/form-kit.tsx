"use client";

import Script from "next/script";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { waLink, WA_MESSAGES } from "@/lib/whatsapp";
import { IconWhatsApp } from "@/components/ui/icons";

export function Field({ label, name, required, hint, error, className, children }: { label: string; name: string; required?: boolean; hint?: string; error?: string; className?: string; children?: ReactNode }) {
  return (
    <div className={cn("flex flex-col", className)}>
      <label htmlFor={name} className="text-[0.62rem] font-medium tracking-[0.22em] text-mist uppercase">
        {label}
        {required && <span className="text-gold"> *</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-mist/80">{hint}</p>}
      {error && <p className="mt-1.5 text-xs text-[#e08a95]" role="alert">{error}</p>}
    </div>
  );
}

export function Input({ name, ...rest }: React.ComponentProps<"input"> & { name: string }) {
  return <input id={name} name={name} className="field" {...rest} />;
}
export function Select({ name, children, ...rest }: React.ComponentProps<"select"> & { name: string }) {
  return (
    <select id={name} name={name} className="field" {...rest}>
      {children}
    </select>
  );
}
export function Textarea({ name, ...rest }: React.ComponentProps<"textarea"> & { name: string }) {
  return <textarea id={name} name={name} rows={3} className="field resize-y" {...rest} />;
}

/** Invisible bot traps: a honeypot field and the time the form was rendered. */
export function BotFields() {
  const [t] = useState(() => Date.now());
  return (
    <>
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="company_website">Leave this field empty</label>
        <input id="company_website" name="company_website" tabIndex={-1} autoComplete="off" />
      </div>
      <input type="hidden" name="_t" value={t} />
    </>
  );
}

/** Cloudflare Turnstile, rendered only when a site key is configured. */
export function Captcha() {
  const key = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  if (!key) return null;
  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />
      <div className="cf-turnstile" data-sitekey={key} data-theme="dark" />
    </>
  );
}

export function Consent() {
  return (
    <div className="space-y-3 text-sm text-mist">
      <label className="flex items-start gap-3">
        <input type="checkbox" name="consentContact" value="true" required className="mt-1 accent-[#C6A66B]" />
        <span>I agree to be contacted by Good Choice Cars about this enquiry. See our <a href="/privacy" className="text-gold underline-offset-4 hover:underline">privacy policy</a>.</span>
      </label>
      <label className="flex items-start gap-3">
        <input type="checkbox" name="consentWhatsapp" value="true" defaultChecked className="mt-1 accent-[#C6A66B]" />
        <span>Send updates about this enquiry on WhatsApp.</span>
      </label>
    </div>
  );
}

export type SubmitResult = { ok: true; enquiryCode: string } | { ok: false; error: string; fieldErrors?: Record<string, string[] | undefined> };

/**
 * Submits a form to a lead endpoint. JSON by default, multipart when the
 * form contains files. Returns the enquiry ID shown on the success screen.
 */
export function useLeadSubmit(endpoint: string, extra?: Record<string, unknown>) {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [result, setResult] = useState<SubmitResult | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    const fd = new FormData(e.currentTarget);
    for (const [k, v] of Object.entries(extra ?? {})) if (v != null) fd.set(k, String(v));
    const hasFiles = [...fd.values()].some((v) => v instanceof File && v.size > 0);
    const utm = new URLSearchParams(window.location.search);
    ["utm_source", "utm_medium", "utm_campaign"].forEach((k) => utm.get(k) && fd.set(k, utm.get(k)!));
    fd.set("sourcePage", window.location.pathname);
    try {
      const res = await fetch(endpoint, hasFiles ? { method: "POST", body: fd } : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries([...fd.entries()].filter(([, v]) => typeof v === "string"))) });
      const data = (await res.json().catch(() => ({ ok: false, error: "Something went wrong." }))) as SubmitResult;
      setResult(data);
      setState(data.ok ? "done" : "idle");
    } catch {
      setResult({ ok: false, error: "We couldn't reach the server. Please check your connection, or message us on WhatsApp." });
      setState("idle");
    }
  }
  const fieldError = (name: string) => (result && !result.ok ? result.fieldErrors?.[name]?.[0] : undefined);
  return { state, result, onSubmit, fieldError, formRef };
}

export function FormError({ result }: { result: SubmitResult | null }) {
  if (!result || result.ok) return null;
  return <p role="alert" className="border-l-2 border-[#e08a95] bg-burgundy/20 px-4 py-3 text-sm text-white/90">{result.error}</p>;
}

export function SuccessPanel({ code, title = "Thank you. We’ve received your enquiry.", children }: { code: string; title?: string; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <div ref={ref} tabIndex={-1} className="border border-gold/40 bg-gold/[0.04] p-8 outline-none sm:p-10" role="status">
      <p className="eyebrow">Enquiry received</p>
      <p className="mt-4 font-display text-2xl font-light text-white">{title}</p>
      <p className="mt-4 text-mist">
        Your enquiry ID is <span className="font-mono text-gold-soft">{code}</span>. Our team will contact you during showroom hours.
      </p>
      {children}
      <a href={waLink(WA_MESSAGES.followUp(code))} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex items-center gap-3 border border-gold/50 px-6 py-3 text-[0.7rem] font-semibold tracking-[0.2em] text-gold uppercase transition-colors hover:bg-gold hover:text-obsidian">
        <IconWhatsApp className="h-4 w-4" /> Follow up on WhatsApp
      </a>
    </div>
  );
}

export function SubmitButton({ sending, children }: { sending: boolean; children: ReactNode }) {
  return (
    <button type="submit" disabled={sending} className="inline-flex w-full items-center justify-center gap-3 bg-gold px-8 py-4 text-[0.72rem] font-semibold tracking-[0.22em] text-obsidian uppercase transition-colors duration-500 hover:bg-gold-soft disabled:opacity-60 sm:w-auto">
      {sending ? "Sending…" : children}
    </button>
  );
}
