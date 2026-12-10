import "server-only";
import { NextResponse } from "next/server";
import { clientIp, hashIp, rateLimit } from "./rate-limit";

export type GuardResult = { ok: true; ipHash: string; userAgent: string | null; trap: boolean } | { ok: false; response: NextResponse };

const json = (status: number, error: string) => NextResponse.json({ ok: false, error }, { status });

/**
 * Bot and abuse protection shared by every public lead endpoint:
 * - rate limit per IP (5 / 10 min per endpoint, 20 / day overall)
 * - honeypot field and minimum fill time (silently accepted, not stored)
 * - optional Cloudflare Turnstile verification when TURNSTILE_SECRET_KEY is set
 */
export async function guardLead(req: Request, data: Record<string, unknown>, bucket: string): Promise<GuardResult> {
  const ip = clientIp(req);
  const a = rateLimit(`lead:${bucket}:${ip}`, 5, 10 * 60_000);
  const b = rateLimit(`lead:day:${ip}`, 20, 24 * 60 * 60_000);
  if (!a.ok || !b.ok) return { ok: false, response: json(429, "You've sent several requests in a short time. Please wait a few minutes, or message us on WhatsApp.") };

  const honeypot = typeof data.company_website === "string" && data.company_website.trim() !== "";
  const started = Number(data._t);
  const tooFast = Number.isFinite(started) && started > 0 && Date.now() - started < 2500;
  const trap = honeypot || tooFast;

  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (secret && !trap) {
    const token = data["cf-turnstile-response"];
    if (typeof token !== "string" || !token) return { ok: false, response: json(400, "Please complete the verification check.") };
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
    }).then((x) => x.json() as Promise<{ success: boolean }>).catch(() => ({ success: false }));
    if (!r.success) return { ok: false, response: json(400, "Verification failed. Please try again.") };
  }
  return { ok: true, ipHash: hashIp(ip), userAgent: req.headers.get("user-agent")?.slice(0, 300) ?? null, trap };
}

/** Parse JSON or multipart bodies into a plain object (+ files). */
export async function readBody(req: Request): Promise<{ data: Record<string, unknown>; files: File[] }> {
  const ct = req.headers.get("content-type") ?? "";
  if (ct.includes("multipart/form-data")) {
    const fd = await req.formData();
    const data: Record<string, unknown> = {};
    const files: File[] = [];
    for (const [k, v] of fd.entries()) {
      if (typeof v === "string") data[k] = v;
      else if (k === "photos" && v.size > 0) files.push(v);
    }
    return { data, files };
  }
  const data = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  return { data: data && typeof data === "object" ? data : {}, files: [] };
}

export const fakeCode = (prefix: string) => `GCC-${prefix}-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900000) + 100000)}`;
