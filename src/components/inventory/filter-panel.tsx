"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { BUDGETS, SORTS } from "@/lib/filters";
import { BODY_LABELS, FUEL_LABELS, STATUS_LABELS, TRANSMISSION_LABELS, PUBLIC_STATUSES } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { IconClose, IconChevron } from "@/components/ui/icons";

type Facets = { makes: { make: string; models: string[] }[]; years: number[]; locations: string[]; colours: string[] };

const KM_OPTIONS = [20000, 40000, 60000, 80000, 100000, 150000];
const URL_KEYS = ["q", "make", "model", "budget", "minPrice", "maxPrice", "minYear", "maxYear", "minRegYear", "maxRegYear", "maxKm", "fuel", "transmission", "body", "owners", "colour", "location", "status", "collection"];

function useQueryState() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, start] = useTransition();
  const set = (updates: Record<string, string | null>) => {
    const p = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (v == null || v === "") p.delete(k);
      else p.set(k, v);
    }
    if (!("page" in updates)) p.delete("page");
    if ("minPrice" in updates || "maxPrice" in updates) p.delete("budget");
    if ("budget" in updates) { p.delete("minPrice"); p.delete("maxPrice"); }
    start(() => router.replace(`${pathname}${p.size ? `?${p}` : ""}`, { scroll: false }));
  };
  const clearAll = () => start(() => router.replace(pathname, { scroll: false }));
  return { sp, set, clearAll, pending };
}

function Group({ title, children, defaultOpen = true }: { title: string; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <fieldset className="border-t border-line py-6">
      <legend className="contents">
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center justify-between text-left">
          <span className="text-[0.66rem] font-semibold tracking-[0.24em] text-white/90 uppercase">{title}</span>
          <IconChevron dir="down" className={cn("h-4 w-4 text-mist transition-transform duration-300", open && "rotate-180")} />
        </button>
      </legend>
      {open && <div className="mt-5">{children}</div>}
    </fieldset>
  );
}

function Chips({ options, value, onChange }: { options: [string, string][]; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(([k, label]) => {
        const on = value.includes(k);
        return (
          <button
            key={k}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on ? value.filter((x) => x !== k) : [...value, k])}
            className={cn("border px-3.5 py-2 text-[0.78rem] transition-colors duration-300", on ? "border-gold bg-gold/10 text-gold" : "border-white/12 text-white/70 hover:border-white/30 hover:text-white")}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

const sel = "field !py-2 text-sm";

export function FilterPanel({ facets, total }: { facets: Facets; total: number }) {
  const { sp, set, clearAll, pending } = useQueryState();
  const [mobileOpen, setMobileOpen] = useState(false);
  const get = (k: string) => sp.get(k) ?? "";
  const getList = (k: string) => (sp.get(k) ?? "").split(",").filter(Boolean);
  const make = get("make");
  const models = facets.makes.find((m) => m.make === make)?.models ?? [];
  const activeCount = URL_KEYS.filter((k) => sp.has(k)).length;

  const panel = (
    <div key={sp.toString()} className={cn("transition-opacity duration-300", pending && "opacity-60")}>
      <div className="flex items-center justify-between pb-6">
        <p className="eyebrow">Refine</p>
        {activeCount > 0 && (
          <button type="button" onClick={clearAll} className="text-[0.7rem] tracking-[0.16em] text-mist uppercase underline-offset-4 hover:text-white hover:underline">
            Clear all filters
          </button>
        )}
      </div>

      <div className="pb-6">
        <input
          aria-label="Search by make or model"
          type="search"
          defaultValue={get("q")}
          placeholder="Search make or model"
          className="field"
          onKeyDown={(e) => e.key === "Enter" && set({ q: (e.target as HTMLInputElement).value })}
          onBlur={(e) => e.target.value !== get("q") && set({ q: e.target.value })}
        />
      </div>

      <Group title="Brand & model">
        <div className="grid gap-4">
          <select aria-label="Brand" className={sel} value={make} onChange={(e) => set({ make: e.target.value, model: null })}>
            <option value="">Any brand</option>
            {facets.makes.map((m) => <option key={m.make} value={m.make}>{m.make}</option>)}
          </select>
          <select aria-label="Model" className={sel} value={get("model")} onChange={(e) => set({ model: e.target.value })} disabled={!make}>
            <option value="">{make ? "Any model" : "Choose a brand first"}</option>
            {models.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
      </Group>

      <Group title="Price">
        <div className="grid gap-4">
          <select aria-label="Budget" className={sel} value={get("budget")} onChange={(e) => set({ budget: e.target.value })}>
            <option value="">Any budget</option>
            {BUDGETS.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-4">
            <input aria-label="Minimum price (₹)" inputMode="numeric" placeholder="Min ₹" defaultValue={get("minPrice")} className={sel} onBlur={(e) => e.target.value !== get("minPrice") && set({ minPrice: e.target.value.replace(/\D/g, "") })} />
            <input aria-label="Maximum price (₹)" inputMode="numeric" placeholder="Max ₹" defaultValue={get("maxPrice")} className={sel} onBlur={(e) => e.target.value !== get("maxPrice") && set({ maxPrice: e.target.value.replace(/\D/g, "") })} />
          </div>
          <p className="text-xs leading-relaxed text-mist">Cars with price on request are hidden while a price filter is applied.</p>
        </div>
      </Group>

      <Group title="Body type">
        <Chips options={Object.entries(BODY_LABELS)} value={getList("body")} onChange={(v) => set({ body: v.join(",") })} />
      </Group>

      <Group title="Fuel">
        <Chips options={Object.entries(FUEL_LABELS)} value={getList("fuel")} onChange={(v) => set({ fuel: v.join(",") })} />
      </Group>

      <Group title="Transmission">
        <Chips options={Object.entries(TRANSMISSION_LABELS)} value={getList("transmission")} onChange={(v) => set({ transmission: v.join(",") })} />
      </Group>

      <Group title="Year" defaultOpen={false}>
        <div className="grid grid-cols-2 gap-4">
          {(["minYear", "maxYear"] as const).map((k) => (
            <select key={k} aria-label={k === "minYear" ? "Manufactured from" : "Manufactured until"} className={sel} value={get(k)} onChange={(e) => set({ [k]: e.target.value })}>
              <option value="">{k === "minYear" ? "From" : "To"}</option>
              {Array.from({ length: new Date().getFullYear() - 1999 }, (_, i) => new Date().getFullYear() - i).map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          ))}
        </div>
        <p className="mt-5 mb-3 text-xs tracking-[0.16em] text-mist uppercase">Registration year</p>
        <div className="grid grid-cols-2 gap-4">
          {(["minRegYear", "maxRegYear"] as const).map((k) => (
            <select key={k} aria-label={k === "minRegYear" ? "Registered from" : "Registered until"} className={sel} value={get(k)} onChange={(e) => set({ [k]: e.target.value })}>
              <option value="">{k === "minRegYear" ? "From" : "To"}</option>
              {Array.from({ length: new Date().getFullYear() - 1999 }, (_, i) => new Date().getFullYear() - i).map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          ))}
        </div>
      </Group>

      <Group title="Kilometres & ownership" defaultOpen={false}>
        <div className="grid gap-4">
          <select aria-label="Maximum kilometres" className={sel} value={get("maxKm")} onChange={(e) => set({ maxKm: e.target.value })}>
            <option value="">Any kilometres</option>
            {KM_OPTIONS.map((k) => <option key={k} value={k}>Up to {k.toLocaleString("en-IN")} km</option>)}
          </select>
          <select aria-label="Ownership" className={sel} value={get("owners")} onChange={(e) => set({ owners: e.target.value })}>
            <option value="">Any ownership</option>
            <option value="1">First owner</option>
            <option value="2">Up to 2 owners</option>
            <option value="3">Up to 3 owners</option>
          </select>
        </div>
      </Group>

      <Group title="Colour, location & availability" defaultOpen={false}>
        <div className="grid gap-4">
          <select aria-label="Colour" className={sel} value={get("colour")} onChange={(e) => set({ colour: e.target.value })}>
            <option value="">Any colour</option>
            {facets.colours.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select aria-label="Location" className={sel} value={get("location")} onChange={(e) => set({ location: e.target.value })}>
            <option value="">Any location</option>
            {facets.locations.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <Chips options={PUBLIC_STATUSES.map((s) => [s, STATUS_LABELS[s]] as [string, string])} value={getList("status")} onChange={(v) => set({ status: v.join(",") })} />
        </div>
      </Group>
    </div>
  );

  return (
    <>
      <div className="flex items-center gap-3 lg:hidden">
        <button type="button" onClick={() => setMobileOpen(true)} className="flex-1 border border-white/20 py-3.5 text-[0.7rem] font-semibold tracking-[0.2em] text-white uppercase">
          Filters{activeCount > 0 && <span className="ml-2 text-gold">({activeCount})</span>}
        </button>
      </div>
      <aside className="hidden lg:block" aria-label="Filters">{panel}</aside>

      <div className={cn("fixed inset-0 z-[60] lg:hidden", mobileOpen ? "visible" : "invisible")} role="dialog" aria-modal="true" aria-label="Filters">
        <div className={cn("absolute inset-0 bg-black/70 transition-opacity duration-500", mobileOpen ? "opacity-100" : "opacity-0")} onClick={() => setMobileOpen(false)} />
        <div className={cn("absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-obsidian transition-transform duration-500 ease-[var(--ease-lux)]", mobileOpen ? "translate-x-0" : "translate-x-full")}>
          <div className="flex h-16 items-center justify-between border-b border-line px-5">
            <span className="text-sm text-white">Filters</span>
            <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close filters"><IconClose className="h-6 w-6" /></button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 pt-6">{panel}</div>
          <div className="border-t border-line p-5">
            <button type="button" onClick={() => setMobileOpen(false)} className="w-full bg-gold py-4 text-[0.7rem] font-semibold tracking-[0.22em] text-obsidian uppercase">
              Show {total} {total === 1 ? "car" : "cars"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export function SortSelect() {
  const { sp, set } = useQueryState();
  return (
    <label className="flex items-center gap-3 text-sm text-mist">
      <span className="hidden sm:inline">Sort by</span>
      <select className="cursor-pointer bg-transparent py-2 text-white focus:outline-none" value={sp.get("sort") ?? "recent"} onChange={(e) => set({ sort: e.target.value === "recent" ? null : e.target.value })}>
        {Object.entries(SORTS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
      </select>
    </label>
  );
}
