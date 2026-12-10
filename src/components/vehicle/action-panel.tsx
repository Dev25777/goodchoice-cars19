"use client";

import { useState } from "react";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { cn } from "@/lib/utils";

const TABS = [
  { key: "TEST_DRIVE", label: "Test drive" },
  { key: "SHOWROOM_VISIT", label: "Visit" },
  { key: "CALLBACK", label: "Callback" },
  { key: "FINANCE", label: "Finance" },
] as const;

export function ActionPanel({ vehicleId, vehicleLabel, disabled }: { vehicleId: string; vehicleLabel: string; disabled?: boolean }) {
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("TEST_DRIVE");
  return (
    <div id="enquire" className="scroll-mt-28 border border-line bg-graphite/50">
      <div role="tablist" aria-label="Request" className="grid grid-cols-4 border-b border-line">
        {TABS.map((t) => (
          <button key={t.key} role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)} className={cn("-mb-px border-b py-4 text-[0.66rem] font-semibold tracking-[0.16em] uppercase transition-colors", tab === t.key ? "border-gold text-gold" : "border-transparent text-mist hover:text-white")}>
            {t.label}
          </button>
        ))}
      </div>
      <div className="p-6 sm:p-8" role="tabpanel">
        {disabled ? (
          <p className="text-sm text-mist">This car is no longer available. Ask us about similar cars instead.</p>
        ) : tab === "TEST_DRIVE" ? (
          <EnquiryForm key="td" compact type="TEST_DRIVE" vehicleId={vehicleId} vehicleLabel={vehicleLabel} fields={["date", "slot", "licence"]} submitLabel="Request test drive" />
        ) : tab === "SHOWROOM_VISIT" ? (
          <EnquiryForm key="sv" compact type="SHOWROOM_VISIT" vehicleId={vehicleId} vehicleLabel={vehicleLabel} fields={["date", "slot"]} submitLabel="Schedule visit" />
        ) : tab === "CALLBACK" ? (
          <EnquiryForm key="cb" compact type="CALLBACK" vehicleId={vehicleId} vehicleLabel={vehicleLabel} fields={["slot", "message"]} submitLabel="Request callback" messagePlaceholder="Anything you'd like us to cover?" />
        ) : (
          <EnquiryForm key="fi" compact type="FINANCE" vehicleId={vehicleId} vehicleLabel={vehicleLabel} fields={["email", "message"]} submitLabel="Ask about finance" messagePlaceholder="Preferred down payment, tenure, employment type…" />
        )}
      </div>
    </div>
  );
}
