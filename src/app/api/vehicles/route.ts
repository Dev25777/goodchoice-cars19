import { NextResponse, type NextRequest } from "next/server";
import { getVehiclesByIds } from "@/lib/data/vehicles";

/** Public, read-only lookup used by favourites, compare and recently viewed. */
export async function GET(req: NextRequest) {
  const ids = (req.nextUrl.searchParams.get("ids") ?? "").split(",").filter(Boolean);
  const vehicles = await getVehiclesByIds(ids);
  return NextResponse.json(
    {
      vehicles: vehicles.map((v) => ({
        id: v.id, slug: v.slug, make: v.make, model: v.model, variant: v.variant, price: v.price, manufacturingYear: v.manufacturingYear,
        kmDriven: v.kmDriven, fuelType: v.fuelType, transmission: v.transmission, bodyType: v.bodyType, status: v.status, cover: v.images[0]?.url ?? null,
      })),
    },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } },
  );
}
