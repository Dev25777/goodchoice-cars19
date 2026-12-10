import Link from "next/link";
import { cn } from "@/lib/utils";

/** Typographic wordmark: GOOD CHOICE over a gold hairline, CARS set wide. */
export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <Link href="/" aria-label="Good Choice Cars — home" className={cn("group inline-flex items-center gap-3", className)}>
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden>
        <rect x="0.5" y="0.5" width="39" height="39" fill="none" stroke="#C6A66B" strokeOpacity="0.7" />
        <path d="M27 14.2A8.5 8.5 0 1 0 28.5 22H20" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="square" />
        <path d="M8 31.5h24" stroke="#C6A66B" strokeWidth="1" />
      </svg>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[0.95rem] font-semibold tracking-[0.22em] text-white">GOOD CHOICE</span>
          <span className="mt-1.5 flex items-center gap-2 text-[0.6rem] font-medium tracking-[0.5em] text-gold">
            CARS<span className="h-px w-6 bg-gold/50" />
            <span className="tracking-[0.3em] text-mist">EST. 1986</span>
          </span>
        </span>
      )}
    </Link>
  );
}
