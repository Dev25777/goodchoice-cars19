"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { STORE_KEYS, useStoredList } from "@/lib/client-store";
import { formatPriceCompact } from "@/lib/utils";

type Mini = { id: string; slug: string; make: string; model: string; variant: string | null; price: number | null; manufacturingYear: number | null };

/** Recently viewed cars, kept in the visitor's own browser. */
export function RecentlyViewed({ excludeId }: { excludeId?: string }) {
  const { list } = useStoredList(STORE_KEYS.recent, 12);
  const [items, setItems] = useState<Mini[]>([]);
  const ids = list.filter((id) => id !== excludeId).slice(0, 6);
  const key = ids.join(",");
  useEffect(() => {
    if (!key) return;
    let alive = true;
    fetch(`/api/vehicles?ids=${key}`)
      .then((r) => (r.ok ? r.json() : { vehicles: [] }))
      .then((d) => alive && setItems(d.vehicles))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [key]);
  if (!key || !items.length) return null;
  return (
    <section className="mt-24 border-t border-line pt-12" aria-label="Recently viewed">
      <p className="eyebrow">Recently viewed</p>
      <ul className="mt-6 flex gap-px overflow-x-auto bg-line">
        {items.map((v) => (
          <li key={v.id} className="min-w-60 flex-1 bg-obsidian">
            <Link href={`/cars/${v.slug}`} className="block p-6 transition-colors hover:bg-graphite">
              <span className="block text-[0.66rem] tracking-[0.2em] text-gold uppercase">{v.make}</span>
              <span className="mt-1 block text-white">{v.model} {v.variant && <span className="text-white/50">{v.variant}</span>}</span>
              <span className="mt-3 block text-sm text-mist tabular">{[v.manufacturingYear, formatPriceCompact(v.price)].filter(Boolean).join(" · ")}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
