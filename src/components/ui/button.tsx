import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "gold" | "outline" | "ghost" | "light";
const styles: Record<Variant, string> = {
  gold: "bg-gold text-obsidian hover:bg-gold-soft",
  outline: "border border-white/25 text-white hover:border-gold hover:text-gold",
  ghost: "text-white/80 hover:text-gold",
  light: "bg-white text-obsidian hover:bg-ivory",
};
const shared =
  "group inline-flex items-center justify-center gap-3 px-7 py-3.5 text-[0.72rem] font-semibold uppercase tracking-[0.22em] transition-[background,color,border-color] duration-500 ease-[var(--ease-lux)] disabled:opacity-50 disabled:pointer-events-none";

export function ButtonLink({ href, variant = "gold", className, children, external, ...rest }: { href: string; variant?: Variant; className?: string; children: ReactNode; external?: boolean } & Omit<ComponentProps<"a">, "href">) {
  if (external || href.startsWith("http") || href.startsWith("tel:") || href.startsWith("mailto:")) {
    return (
      <a href={href} className={cn(shared, styles[variant], className)} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cn(shared, styles[variant], className)}>
      {children}
    </Link>
  );
}

export function Button({ variant = "gold", className, ...rest }: { variant?: Variant } & ComponentProps<"button">) {
  return <button className={cn(shared, styles[variant], className)} {...rest} />;
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("eyebrow flex items-center gap-4", className)}>
      <span className="h-px w-8 bg-gold/60" aria-hidden />
      {children}
    </p>
  );
}

export function SectionHeading({ eyebrow, title, intro, className, align = "left" }: { eyebrow?: string; title: ReactNode; intro?: ReactNode; className?: string; align?: "left" | "center" }) {
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center [&_p.eyebrow]:justify-center", className)}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 className="mt-6 text-[2rem] leading-[1.08] font-light sm:text-[2.75rem] lg:text-[3.25rem]">{title}</h2>
      {intro && <p className="mt-6 max-w-2xl text-[1.02rem] leading-relaxed text-mist">{intro}</p>}
    </div>
  );
}

/** Editorial italic accent for a word or two inside a heading. */
export function Em({ children }: { children: ReactNode }) {
  return <em className="font-serif font-normal text-gold-soft not-italic [font-style:italic]">{children}</em>;
}
