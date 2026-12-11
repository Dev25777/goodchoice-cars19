import type { ReactNode } from "react";
import type { VehicleCardData } from "@/lib/types";
import { VehicleCard } from "@/components/vehicle/vehicle-card";

export function InventoryGrid({ items, empty, cols = 3 }: { items: VehicleCardData[]; empty?: ReactNode; cols?: 2 | 3 }) {
  if (!items.length) return <div className="border border-line px-8 py-20 text-center">{empty}</div>;
  return (
    <ul className={cols === 3 ? "grid gap-6 md:grid-cols-2 xl:grid-cols-3" : "grid gap-6 md:grid-cols-2 2xl:grid-cols-3"}>
      {items.map((v, i) => (
        <li key={v.id}>
          <VehicleCard v={v} priority={i < 2} className="h-full" />
        </li>
      ))}
    </ul>
  );
}
