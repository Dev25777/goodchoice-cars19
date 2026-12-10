import type { TestimonialData } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { IconStar } from "@/components/ui/icons";

export function TestimonialList({ items }: { items: TestimonialData[] }) {
  return (
    <ul className="grid gap-px bg-line md:grid-cols-2">
      {items.map((t) => (
        <li key={t.id} className="flex flex-col bg-obsidian p-8 sm:p-12">
          {t.rating != null && (
            <p className="flex gap-1 text-gold" aria-label={`${t.rating} out of 5`}>
              {Array.from({ length: 5 }).map((_, i) => <IconStar key={i} className={i < t.rating! ? "h-3.5 w-3.5" : "h-3.5 w-3.5 opacity-20"} />)}
            </p>
          )}
          <blockquote className="mt-7 font-serif text-[1.55rem] leading-[1.35] text-white/90 italic">{t.body}</blockquote>
          <footer className="mt-auto flex items-center gap-4 pt-10 text-sm text-mist">
            <span className="h-px w-8 bg-gold/50" />
            <span>
              {t.authorName}
              {t.location && `, ${t.location}`}
              <span className="text-white/30"> · </span>
              {t.source === "GOOGLE" ? "Google review" : t.source.toLowerCase()}
              {t.reviewDate && <span className="text-white/30"> · {formatDate(t.reviewDate, { month: "short", year: "numeric" })}</span>}
            </span>
          </footer>
        </li>
      ))}
    </ul>
  );
}
