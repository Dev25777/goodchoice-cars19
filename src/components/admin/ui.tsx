import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function AdminHeader({ title, description, actions, back }: { title: string; description?: ReactNode; actions?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <header className="mb-10 flex flex-col gap-6 border-b border-line pb-8 md:flex-row md:items-end md:justify-between">
      <div>
        {back && <Link href={back.href} className="text-xs tracking-[0.16em] text-mist uppercase hover:text-white">← {back.label}</Link>}
        <h1 className="mt-2 text-3xl font-light">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm text-mist">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </header>
  );
}

export function Card({ title, children, className, actions }: { title?: string; children: ReactNode; className?: string; actions?: ReactNode }) {
  return (
    <section className={cn("border border-line bg-graphite/40", className)}>
      {title && (
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 className="text-[0.7rem] font-semibold tracking-[0.2em] text-white/90 uppercase">{title}</h2>
          {actions}
        </div>
      )}
      <div className="p-6">{children}</div>
    </section>
  );
}

export function Stat({ label, value, href, hint }: { label: string; value: ReactNode; href?: string; hint?: string }) {
  const inner = (
    <>
      <p className="text-[0.62rem] tracking-[0.22em] text-mist uppercase">{label}</p>
      <p className="mt-3 font-display text-4xl font-light text-white tabular">{value}</p>
      {hint && <p className="mt-1 text-xs text-mist">{hint}</p>}
    </>
  );
  return href ? <Link href={href} className="block bg-obsidian p-6 transition-colors hover:bg-graphite">{inner}</Link> : <div className="bg-obsidian p-6">{inner}</div>;
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "gold" | "red" | "green" | "muted" }) {
  const tones = {
    neutral: "border-white/20 text-white/80",
    gold: "border-gold/50 text-gold",
    red: "border-[#e08a95]/50 text-[#e08a95]",
    green: "border-emerald-400/40 text-emerald-300",
    muted: "border-white/10 text-mist",
  };
  return <span className={cn("inline-block border px-2 py-0.5 text-[0.62rem] tracking-[0.14em] whitespace-nowrap uppercase", tones[tone])}>{children}</span>;
}

export const btn = "inline-flex items-center justify-center gap-2 px-5 py-2.5 text-[0.68rem] font-semibold tracking-[0.18em] uppercase transition-colors disabled:opacity-50";
export const btnGold = cn(btn, "bg-gold text-obsidian hover:bg-gold-soft");
export const btnOutline = cn(btn, "border border-white/20 text-white hover:border-gold hover:text-gold");
export const btnDanger = cn(btn, "border border-[#e08a95]/40 text-[#e08a95] hover:bg-burgundy/40");
export const input = "w-full border border-white/12 bg-obsidian px-3 py-2.5 text-sm text-white placeholder:text-mist/50 focus:border-gold focus:outline-none";
export const label = "mb-1.5 block text-[0.62rem] font-medium tracking-[0.18em] text-mist uppercase";

export function Table({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto border border-line">
      <table className="w-full text-left text-sm [&_td]:border-t [&_td]:border-line [&_td]:px-4 [&_td]:py-3 [&_th]:px-4 [&_th]:py-3 [&_th]:text-[0.62rem] [&_th]:font-medium [&_th]:tracking-[0.18em] [&_th]:text-mist [&_th]:uppercase [&_tr:hover_td]:bg-white/[0.02]">{children}</table>
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="border border-dashed border-line px-6 py-12 text-center text-sm text-mist">{children}</p>;
}

export function Pager({ page, pages, href }: { page: number; pages: number; href: (p: number) => string }) {
  if (pages <= 1) return null;
  return (
    <nav className="mt-6 flex items-center gap-3 text-sm" aria-label="Pagination">
      {page > 1 && <Link className={btnOutline} href={href(page - 1)}>Previous</Link>}
      <span className="text-mist tabular">Page {page} of {pages}</span>
      {page < pages && <Link className={btnOutline} href={href(page + 1)}>Next</Link>}
    </nav>
  );
}
