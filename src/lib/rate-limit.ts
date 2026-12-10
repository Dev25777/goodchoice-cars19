import "server-only";
import { createHash } from "node:crypto";

/**
 * In-memory sliding-window rate limiter. Adequate for a single Node instance
 * (VPS / single container). For multi-instance deployments, swap the store
 * for Redis (e.g. Upstash) — see docs/DEPLOYMENT.md.
 */
const buckets = new Map<string, number[]>();

export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; retryAfter: number } {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return { ok: false, retryAfter: Math.ceil((windowMs - (now - hits[0])) / 1000) };
  }
  hits.push(now);
  buckets.set(key, hits);
  if (buckets.size > 10_000) {
    for (const [k, v] of buckets) if (!v.some((t) => now - t < windowMs)) buckets.delete(k);
  }
  return { ok: true, retryAfter: 0 };
}

export function clientIp(req: Request): string {
  const h = req.headers;
  return h.get("cf-connecting-ip") ?? h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

/** Store only a salted hash of the IP (privacy-conscious lead records). */
export function hashIp(ip: string): string {
  return createHash("sha256").update(`${process.env.AUTH_SECRET ?? "gcc"}:${ip}`).digest("hex").slice(0, 32);
}
