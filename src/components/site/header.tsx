"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV } from "@/config/site";
import { useI18n } from "@/i18n/provider";
import { LOCALES, LOCALE_NAMES, type DictKey } from "@/i18n/dictionaries";
import { cn } from "@/lib/utils";
import { waLink, WA_MESSAGES, telLink } from "@/lib/whatsapp";
import { Logo } from "./logo";
import { IconClose, IconMenu, IconWhatsApp } from "@/components/ui/icons";

export function Header({ whatsapp, phone, phoneDisplay }: { whatsapp: string; phone: string; phoneDisplay: string }) {
  const pathname = usePathname();
  const { t, locale, setLocale } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <header
        className={cn(
          "no-print fixed inset-x-0 top-0 z-50 transition-[background,border-color,backdrop-filter] duration-700 ease-[var(--ease-lux)]",
          scrolled || open ? "border-b border-line bg-obsidian/88 backdrop-blur-xl" : "border-b border-transparent bg-gradient-to-b from-obsidian/70 to-transparent",
        )}
      >
        <div className="container-site flex h-20 items-center justify-between gap-6">
          <Logo />
          <nav aria-label="Primary" className="hidden items-center gap-8 xl:flex">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={cn(
                  "relative py-2 text-[0.78rem] tracking-[0.08em] transition-colors duration-300",
                  isActive(n.href) ? "text-white after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:bg-gold" : "text-white/65 hover:text-white",
                )}
              >
                {t(`nav.${n.key}` as DictKey)}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <label className="sr-only" htmlFor="locale">Language</label>
            <select
              id="locale"
              value={locale}
              onChange={(e) => setLocale(e.target.value as typeof locale)}
              className="hidden cursor-pointer bg-transparent py-1 pr-5 text-[0.7rem] tracking-[0.14em] text-white/60 uppercase hover:text-white sm:block"
            >
              {LOCALES.map((l) => (
                <option key={l} value={l}>{LOCALE_NAMES[l]}</option>
              ))}
            </select>
            <a
              href={waLink(WA_MESSAGES.general, whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-2.5 border border-gold/50 px-4 py-2.5 text-[0.68rem] font-semibold tracking-[0.2em] text-gold uppercase transition-colors duration-500 hover:bg-gold hover:text-obsidian md:inline-flex"
            >
              <IconWhatsApp className="h-3.5 w-3.5" /> {t("cta.whatsapp")}
            </a>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? t("menu.close") : t("menu.open")}
              className="-mr-2 p-2 text-white xl:hidden"
            >
              {open ? <IconClose className="h-6 w-6" /> : <IconMenu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </header>

      <div
        id="mobile-nav"
        className={cn(
          "fixed inset-0 z-40 bg-obsidian pt-24 transition-[opacity,visibility] duration-500 xl:hidden",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
      >
        <nav aria-label="Mobile" className="container-site flex h-full flex-col">
          <ul className="flex flex-col">
            {NAV.map((n, i) => (
              <li key={n.href} className="border-b border-line">
                <Link
                  href={n.href}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline justify-between py-5 font-display text-2xl font-light text-white"
                >
                  {t(`nav.${n.key}` as DictKey)}
                  <span className="text-xs tabular text-gold/70">0{i + 1}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-10 grid grid-cols-2 gap-3">
            <a href={waLink(WA_MESSAGES.general, whatsapp)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 bg-gold py-4 text-[0.7rem] font-semibold tracking-[0.2em] text-obsidian uppercase">
              <IconWhatsApp className="h-4 w-4" /> WhatsApp
            </a>
            <a href={telLink(phone)} className="flex items-center justify-center border border-white/20 py-4 text-[0.7rem] font-semibold tracking-[0.2em] text-white uppercase">
              {phoneDisplay}
            </a>
          </div>
          <div className="mt-8 flex gap-5 text-sm text-mist">
            {LOCALES.map((l) => (
              <button key={l} onClick={() => setLocale(l)} className={cn(l === locale && "text-gold")}>{LOCALE_NAMES[l]}</button>
            ))}
          </div>
        </nav>
      </div>
    </>
  );
}
