"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { STORE_KEYS, useStoredList } from "@/lib/client-store";
import { formatPrice } from "@/lib/utils";
import { FavouriteButton } from "@/components/vehicle/vehicle-actions-client";

type Mini = { id: string; slug: string; make: string; model: string; variant: string | null; price: number | null; manufacturingYear: number | null };

export function FavouritesList() {
  const { list } = useStoredList(STORE_KEYS.favourites, 60);
  const [items, setItems] = useState<Mini[] | null>(null);
  const key = list.join(",");
  useEffect(() => {
    let alive = true;
    (key ? fetch(`/api/vehicles?ids=${key}`).then((r) => r.json()) : Promise.resolve({ vehicles: [] }))
      .then((d: { vehicles: Mini[] }) => alive && setItems(d.vehicles))
      .catch(() => alive && setItems([]));
    return () => {
      alive = false;
    };
  }, [key]);
  if (items === null) return <p className="text-mist">Loading…</p>;
  if (!items.length)
    return (
      <div className="border border-line px-8 py-20 text-center">
        <p className="font-display text-2xl font-light text-white">No saved cars yet.</p>
        <Link href="/cars" className="link-underline mt-6 inline-block text-[0.72rem] font-semibold tracking-[0.2em] text-gold uppercase">Browse cars</Link>
      </div>
    );
  return (
    <ul className="border-t border-line">
      {items.map((v) => (
        <li key={v.id} className="flex items-center justify-between gap-6 border-b border-line py-6">
          <Link href={`/cars/${v.slug}`} className="group">
            <span className="eyebrow">{v.make}</span>
            <span className="mt-1 block text-xl text-white group-hover:text-gold">{v.model} {v.variant && <span className="text-white/50">{v.variant}</span>}</span>
          </Link>
          <div className="flex items-center gap-8">
            <span className="text-white tabular">{formatPrice(v.price)}</span>
            <FavouriteButton id={v.id} />
          </div>
        </li>
      ))}
    </ul>
  );
}
