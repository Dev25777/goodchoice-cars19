"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/site/logo";

export function AdminNav({ items, user, logout }: { items: { href: string; label: string; badge?: number }[]; user: { name: string; role: string }; logout: () => Promise<void> }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  return (
    <aside className="border-b border-line bg-graphite/40 lg:sticky lg:top-0 lg:h-screen lg:border-r lg:border-b-0">
      <div className="flex h-16 items-center justify-between px-5 lg:h-20">
        <Logo compact />
        <span className="hidden text-[0.6rem] tracking-[0.3em] text-gold uppercase lg:block">Console</span>
        <button className="text-sm text-mist lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open}>Menu</button>
      </div>
      <nav className={cn("flex-col px-3 pb-6 lg:flex", open ? "flex" : "hidden")} aria-label="Admin">
        {items.map((i) => (
          <Link key={i.href} href={i.href} onClick={() => setOpen(false)} className={cn("flex items-center justify-between px-3 py-2.5 text-sm transition-colors", active(i.href) ? "bg-white/[0.04] text-white shadow-[inset_2px_0_0_#C6A66B]" : "text-white/60 hover:text-white")}>
            {i.label}
            {i.badge ? <span className="bg-gold px-1.5 text-[0.65rem] font-semibold text-obsidian tabular">{i.badge}</span> : null}
          </Link>
        ))}
        <div className="mt-8 border-t border-line px-3 pt-6 text-xs">
          <p className="text-white">{user.name}</p>
          <p className="mt-0.5 text-mist">{user.role}</p>
          <div className="mt-4 flex gap-4">
            <Link href="/admin/account" className="text-mist hover:text-white">Account</Link>
            <Link href="/" target="_blank" className="text-mist hover:text-white">View site</Link>
            <form action={logout}><button className="text-mist hover:text-white">Sign out</button></form>
          </div>
        </div>
      </nav>
    </aside>
  );
}
