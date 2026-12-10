"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { COMPARE_MAX, STORE_KEYS, useStoredList } from "@/lib/client-store";
import { cn } from "@/lib/utils";

export function CompareTray() {
  const { list, clear } = useStoredList(STORE_KEYS.compare, COMPARE_MAX);
  const pathname = usePathname();
  if (!list.length || pathname.startsWith("/compare")) return null;
  return (
    <div className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-gold/30 bg-graphite/95 backdrop-blur-xl">
      <div className="container-site flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="eyebrow">Compare</span>
          <span className="flex gap-1.5" aria-hidden>
            {Array.from({ length: COMPARE_MAX }).map((_, i) => (
              <span key={i} className={cn("h-1.5 w-6", i < list.length ? "bg-gold" : "bg-white/15")} />
            ))}
          </span>
          <span className="text-sm text-mist tabular">{list.length} of {COMPARE_MAX}</span>
        </div>
        <div className="flex items-center gap-5">
          <button onClick={clear} className="text-xs tracking-[0.18em] text-mist uppercase hover:text-white">Clear</button>
          <Link href={`/compare?ids=${list.join(",")}`} className="bg-gold px-5 py-2.5 text-[0.68rem] font-semibold tracking-[0.2em] text-obsidian uppercase">
            Compare now
          </Link>
        </div>
      </div>
    </div>
  );
}
