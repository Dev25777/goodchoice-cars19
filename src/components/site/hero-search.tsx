"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { BUDGETS } from "@/lib/filters";
import { FUEL_LABELS, TRANSMISSION_LABELS } from "@/lib/labels";
import { IconArrow } from "@/components/ui/icons";

type Facets = { makes: { make: string; models: string[] }[] };

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col justify-center border-line px-5 py-3 lg:border-r">
      <label htmlFor={id} className="text-[0.6rem] tracking-[0.24em] text-gold uppercase">{label}</label>
      {children}
    </div>
  );
}

export function HeroSearch({ facets }: { facets: Facets }) {
  const router = useRouter();
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [budget, setBudget] = useState("");
  const [fuel, setFuel] = useState("");
  const [transmission, setTransmission] = useState("");
  const models = useMemo(() => facets.makes.find((m) => m.make === make)?.models ?? [], [facets, make]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const p = new URLSearchParams();
    if (make) p.set("make", make);
    if (model) p.set("model", model);
    if (budget) p.set("budget", budget);
    if (fuel) p.set("fuel", fuel);
    if (transmission) p.set("transmission", transmission);
    router.push(`/cars${p.size ? `?${p}` : ""}`);
  }

  const sel = "mt-1 w-full cursor-pointer bg-transparent py-1 text-[0.92rem] text-white focus:outline-none";

  return (
    <form onSubmit={submit} role="search" aria-label="Search inventory" className="grid grid-cols-2 border border-white/12 bg-obsidian/55 backdrop-blur-xl lg:grid-cols-[repeat(5,minmax(0,1fr))_auto]">
      <Field id="hs-make" label="Brand">
        <select id="hs-make" className={sel} value={make} onChange={(e) => { setMake(e.target.value); setModel(""); }}>
          <option value="">Any brand</option>
          {facets.makes.map((m) => <option key={m.make} value={m.make}>{m.make}</option>)}
        </select>
      </Field>
      <Field id="hs-model" label="Model">
        <select id="hs-model" className={sel} value={model} onChange={(e) => setModel(e.target.value)} disabled={!make}>
          <option value="">{make ? "Any model" : "Choose a brand"}</option>
          {models.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
      </Field>
      <Field id="hs-budget" label="Budget">
        <select id="hs-budget" className={sel} value={budget} onChange={(e) => setBudget(e.target.value)}>
          <option value="">Any budget</option>
          {BUDGETS.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
        </select>
      </Field>
      <Field id="hs-fuel" label="Fuel type">
        <select id="hs-fuel" className={sel} value={fuel} onChange={(e) => setFuel(e.target.value)}>
          <option value="">Any fuel</option>
          {Object.entries(FUEL_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
      </Field>
      <Field id="hs-trans" label="Transmission">
        <select id="hs-trans" className={sel} value={transmission} onChange={(e) => setTransmission(e.target.value)}>
          <option value="">Any</option>
          {Object.entries(TRANSMISSION_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
      </Field>
      <button type="submit" className="group col-span-2 flex items-center justify-center gap-3 bg-gold px-8 py-5 text-[0.7rem] font-semibold tracking-[0.22em] text-obsidian uppercase transition-colors duration-500 hover:bg-gold-soft lg:col-span-1">
        Search <IconArrow className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
      </button>
    </form>
  );
}
