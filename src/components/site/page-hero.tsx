import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { JsonLd } from "./json-ld";
import { breadcrumbJsonLd } from "@/lib/seo";

export function PageHero({
  eyebrow,
  title,
  intro,
  image,
  crumbs,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  image?: string;
  crumbs: { name: string; path: string }[];
  children?: ReactNode;
}) {
  const trail = [{ name: "Home", path: "/" }, ...crumbs];
  return (
    <section className="relative isolate overflow-hidden border-b border-line pt-40 pb-20 sm:pt-48 sm:pb-24">
      {image && (
        <>
          <Image src={image} alt="" fill priority sizes="100vw" className="-z-20 object-cover opacity-45" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-obsidian via-obsidian/85 to-obsidian/30" />
          <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-obsidian to-transparent" />
        </>
      )}
      <div className="container-site">
        <nav aria-label="Breadcrumb" className="mb-10">
          <ol className="flex flex-wrap items-center gap-2 text-[0.7rem] tracking-[0.16em] text-mist uppercase">
            {trail.map((c, i) => (
              <li key={c.path} className="flex items-center gap-2">
                {i > 0 && <span className="text-white/20">/</span>}
                {i < trail.length - 1 ? <Link href={c.path} className="hover:text-white">{c.name}</Link> : <span aria-current="page" className="text-white/80">{c.name}</span>}
              </li>
            ))}
          </ol>
        </nav>
        <p className="eyebrow rise flex items-center gap-4"><span className="h-px w-8 bg-gold/60" />{eyebrow}</p>
        <h1 className="rise rise-1 mt-6 max-w-4xl text-[2.6rem] leading-[1.04] font-light sm:text-6xl lg:text-[4.5rem]">{title}</h1>
        {intro && <div className="rise rise-2 mt-7 max-w-2xl text-[1.05rem] leading-relaxed text-mist">{intro}</div>}
        {children && <div className="rise rise-3 mt-10">{children}</div>}
      </div>
      <JsonLd data={breadcrumbJsonLd(trail)} />
    </section>
  );
}
