"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { IconWhatsApp } from "@/components/ui/icons";
import { waLink, WA_MESSAGES } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

export function FloatingWhatsApp({ number }: { number: string }) {
  const [visible, setVisible] = useState(false);
  const pathname = usePathname();
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 360);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  // Vehicle pages have their own vehicle-specific WhatsApp action.
  if (pathname.startsWith("/cars/")) return null;
  return (
    <a
      href={waLink(WA_MESSAGES.general, number)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Good Choice Cars on WhatsApp"
      className={cn(
        "no-print group fixed right-5 bottom-5 z-40 flex h-14 items-center gap-0 overflow-hidden rounded-full border border-gold/40 bg-obsidian/90 pr-0 pl-4 text-gold shadow-[0_10px_40px_-10px_rgba(0,0,0,0.8)] backdrop-blur-md transition-all duration-700 ease-[var(--ease-lux)] hover:bg-gold hover:text-obsidian sm:right-8 sm:bottom-8",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0",
      )}
    >
      <IconWhatsApp className="h-6 w-6 shrink-0" />
      <span className="max-w-0 overflow-hidden pr-4 pl-0 text-[0.68rem] font-semibold tracking-[0.2em] whitespace-nowrap uppercase opacity-0 transition-all duration-500 group-hover:max-w-40 group-hover:pl-3 group-hover:opacity-100">
        Chat with us
      </span>
    </a>
  );
}
