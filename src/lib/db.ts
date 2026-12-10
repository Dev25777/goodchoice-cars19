import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 5_000,
    max: Number(process.env.DATABASE_POOL_SIZE ?? 10),
  });
  return new PrismaClient({ adapter, log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"] });
}

export const prisma: PrismaClient = globalForPrisma.prisma ?? createClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

/**
 * True when a database is configured and we are not in the static build phase.
 * During `next build` pages are prerendered from fallback content and
 * re-generated from the database at runtime (ISR / dynamic rendering).
 */
export function dbAvailable(): boolean {
  if (!process.env.DATABASE_URL) return false;
  if (process.env.NEXT_PHASE === "phase-production-build") return false;
  return true;
}

/** Run a read query; on any database failure fall back to static content so the site never hard-fails. */
export async function withFallback<T>(query: () => Promise<T>, fallback: () => T | Promise<T>, label = "query"): Promise<T> {
  if (!dbAvailable()) return fallback();
  try {
    return await query();
  } catch (err) {
    console.error(`[db] ${label} failed, serving fallback content:`, (err as Error).message);
    return fallback();
  }
}
