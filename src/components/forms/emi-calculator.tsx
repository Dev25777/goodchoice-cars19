"use client";

import { useMemo, useState } from "react";
import { formatPrice } from "@/lib/utils";
import { BotFields, Consent, Field, FormError, Input, Select, SubmitButton, SuccessPanel, useLeadSubmit } from "./form-kit";

/** Standard reducing-balance EMI: P·r·(1+r)^n / ((1+r)^n − 1). */
export function emi(principal: number, annualRatePct: number, months: number) {
  if (principal <= 0 || months <= 0) return 0;
  const r = annualRatePct / 12 / 100;
  if (r === 0) return principal / months;
  const f = Math.pow(1 + r, months);
  return (principal * r * f) / (f - 1);
}

function Slider({ label, value, min, max, step, onChange, display }: { label: string; value: number; min: number; max: number; step: number; onChange: (n: number) => void; display: string }) {
  const id = label.replace(/\W+/g, "-").toLowerCase();
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="text-[0.62rem] font-medium tracking-[0.22em] text-mist uppercase">{label}</label>
        <output htmlFor={id} className="font-display text-lg text-white tabular">{display}</output>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-4 w-full accent-[#C6A66B]" />
    </div>
  );
}

export function EmiCalculator({ initialPrice = 600000 }: { initialPrice?: number }) {
  const [price, setPrice] = useState(initialPrice);
  const [down, setDown] = useState(Math.round(initialPrice * 0.2));
  const [rate, setRate] = useState(12);
  const [tenure, setTenure] = useState(48);
  const loan = Math.max(0, price - down);
  const { monthly, total, interest } = useMemo(() => {
    const m = emi(loan, rate, tenure);
    return { monthly: m, total: m * tenure, interest: m * tenure - loan };
  }, [loan, rate, tenure]);
  const { state, result, onSubmit, fieldError } = useLeadSubmit("/api/enquiries", { type: "FINANCE", vehiclePrice: price, downPayment: down, loanAmount: loan, interestRate: rate, tenureMonths: tenure });

  return (
    <div className="grid gap-px bg-line lg:grid-cols-2">
      <div className="space-y-10 bg-obsidian p-8 sm:p-12">
        <Slider label="Vehicle price" value={price} min={100000} max={5000000} step={10000} onChange={(n) => { setPrice(n); if (down > n) setDown(n); }} display={formatPrice(price)} />
        <Slider label="Down payment" value={down} min={0} max={price} step={5000} onChange={setDown} display={formatPrice(down)} />
        <div className="flex items-baseline justify-between border-y border-line py-5">
          <span className="text-[0.62rem] font-medium tracking-[0.22em] text-mist uppercase">Loan amount</span>
          <span className="font-display text-lg text-white tabular">{formatPrice(loan)}</span>
        </div>
        <Slider label="Interest rate (p.a.)" value={rate} min={6} max={24} step={0.25} onChange={setRate} display={`${rate.toFixed(2)}%`} />
        <Slider label="Tenure" value={tenure} min={12} max={84} step={6} onChange={setTenure} display={`${tenure} months`} />
      </div>
      <div className="flex flex-col bg-graphite/60 p-8 sm:p-12">
        <p className="eyebrow">Estimated monthly EMI</p>
        <p className="mt-4 font-display text-5xl font-light text-white tabular sm:text-6xl" aria-live="polite">{formatPrice(Math.round(monthly))}</p>
        <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-line pt-8">
          <div><dt className="text-sm text-mist">Total interest</dt><dd className="mt-1 text-xl text-white tabular">{formatPrice(Math.round(interest))}</dd></div>
          <div><dt className="text-sm text-mist">Total repayment</dt><dd className="mt-1 text-xl text-white tabular">{formatPrice(Math.round(total))}</dd></div>
        </dl>
        <p className="mt-8 border-l-2 border-gold/60 pl-4 text-xs leading-relaxed text-mist">
          Indicative estimate only. Actual interest rates, eligibility, approval and loan terms are decided and confirmed by the finance provider. Processing fees and other charges are not included.
        </p>

        <div className="mt-auto pt-12">
          {state === "done" && result?.ok ? (
            <SuccessPanel code={result.enquiryCode} title="Thank you. We’ll help you with finance." />
          ) : (
            <form onSubmit={onSubmit} className="relative space-y-7">
              <BotFields />
              <p className="text-[0.7rem] font-semibold tracking-[0.24em] text-white uppercase">Ask for finance assistance</p>
              <div className="grid gap-7 sm:grid-cols-2">
                <Field label="Your name" name="name" required error={fieldError("name")}><Input name="name" required autoComplete="name" /></Field>
                <Field label="Mobile number" name="phone" required error={fieldError("phone")}><Input name="phone" type="tel" required autoComplete="tel" /></Field>
                <Field label="Employment" name="employmentType">
                  <Select name="employmentType" defaultValue="">
                    <option value="">Select</option>
                    <option>Salaried</option><option>Self-employed</option><option>Business owner</option><option>Other</option>
                  </Select>
                </Field>
                <Field label="Monthly income (₹)" name="monthlyIncome"><Input name="monthlyIncome" inputMode="numeric" /></Field>
              </div>
              <Consent />
              <FormError result={result} />
              <SubmitButton sending={state === "sending"}>Request finance help</SubmitButton>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
