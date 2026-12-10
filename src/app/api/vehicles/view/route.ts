import { NextResponse, type NextRequest } from "next/server";
import { recordView } from "@/lib/data/vehicles";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const ip = clientIp(req);
  if (!rateLimit(`view:${ip}`, 60, 60_000).ok) return new NextResponse(null, { status: 204 });
  try {
    const { id } = (await req.json()) as { id?: unknown };
    if (typeof id === "string" && /^[a-z0-9]{10,40}$/i.test(id)) await recordView(id);
  } catch {
    /* ignore malformed beacons */
  }
  return new NextResponse(null, { status: 204 });
}
