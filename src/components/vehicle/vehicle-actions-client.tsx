"use client";

import { useEffect, useState } from "react";
import { COMPARE_MAX, STORE_KEYS, useStoredList } from "@/lib/client-store";
import { IconCompare, IconHeart, IconShare } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

export function FavouriteButton({ id, className, withLabel }: { id: string; className?: string; withLabel?: boolean }) {
  const { has, toggle } = useStoredList(STORE_KEYS.favourites, 60);
  const on = has(id);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        toggle(id);
      }}
      aria-pressed={on}
      aria-label={on ? "Remove from favourites" : "Save to favourites"}
      className={cn("inline-flex items-center gap-2 transition-colors duration-300", on ? "text-gold" : "text-white/70 hover:text-white", className)}
    >
      <IconHeart filled={on} className="h-[18px] w-[18px]" />
      {withLabel && <span>{on ? "Saved" : "Save"}</span>}
    </button>
  );
}

export function CompareButton({ id, className, withLabel }: { id: string; className?: string; withLabel?: boolean }) {
  const { has, toggle } = useStoredList(STORE_KEYS.compare, COMPARE_MAX);
  const [msg, setMsg] = useState<string | null>(null);
  const on = has(id);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        const r = toggle(id);
        if (r === "full") {
          setMsg(`You can compare up to ${COMPARE_MAX} cars`);
          setTimeout(() => setMsg(null), 2600);
        }
      }}
      aria-pressed={on}
      className={cn("relative inline-flex items-center gap-2 transition-colors duration-300", on ? "text-gold" : "text-white/70 hover:text-white", className)}
    >
      <IconCompare className="h-[18px] w-[18px]" />
      {withLabel && <span>{on ? "In compare" : "Compare"}</span>}
      {msg && <span role="status" className="absolute top-full left-0 mt-2 whitespace-nowrap bg-graphite px-3 py-2 text-xs text-white">{msg}</span>}
    </button>
  );
}

export function ShareButton({ title, url, className }: { title: string; url: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={cn("inline-flex items-center gap-2 text-white/70 transition-colors hover:text-white", className)}
      onClick={async () => {
        const full = new URL(url, window.location.origin).toString();
        if (navigator.share) {
          try {
            await navigator.share({ title, url: full });
            return;
          } catch {
            /* dismissed */
          }
        }
        await navigator.clipboard.writeText(full);
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      }}
    >
      <IconShare className="h-[18px] w-[18px]" />
      <span>{copied ? "Link copied" : "Share"}</span>
    </button>
  );
}

/** Records the vehicle in the "recently viewed" list. */
export function TrackRecentlyViewed({ id }: { id: string }) {
  const { push } = useStoredList(STORE_KEYS.recent, 12);
  useEffect(() => {
    push(id);
    // Count the view server-side (pages are cached, so this is done from the client).
    const key = `gcc_viewed_${id}`;
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, "1");
      navigator.sendBeacon?.("/api/vehicles/view", JSON.stringify({ id }));
    }
  }, [id, push]);
  return null;
}
