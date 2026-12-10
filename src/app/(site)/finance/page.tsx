import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/site/page-hero";
import { EmiCalculator } from "@/components/forms/emi-calculator";
import { Em, SectionHeading } from "@/components/ui/button";

export const metadata = pageMetadata({ title: "Used Car Finance & EMI Calculator", description: "Estimate your used-car EMI and request finance assistance from Good Choice Cars, Belagavi. Indicative estimates only — terms are set by the lender.", path: "/finance" });

export default function FinancePage() {
  return (
    <>
      <PageHero eyebrow="Car finance" title={<>Finance, <Em>made clear.</Em></>} intro="Work out an indicative monthly instalment, then let our team help you approach a lender with the right documents." crumbs={[{ name: "Finance", path: "/finance" }]} />
      <section className="container-site py-20"><EmiCalculator /></section>
      <section className="container-site grid gap-16 pb-28 lg:grid-cols-2">
        <SectionHeading eyebrow="How we help" title="Assistance, not promises" intro="We help you prepare and submit a finance application through lending partners. The lender decides the interest rate, eligibility and final terms; we keep you informed along the way." />
        <div className="grid gap-px self-end bg-line sm:grid-cols-2">
          {[
            ["Documents usually needed", "ID and address proof, PAN, recent bank statements, and income proof (salary slips or ITR)."],
            ["Down payment", "A larger down payment reduces your loan amount and the total interest you pay."],
            ["Tenure", "Longer tenures lower the EMI but increase total interest."],
            ["Your decision", "You are never obliged to take a loan through a partner we suggest."],
          ].map(([t, d]) => (
            <div key={t} className="bg-obsidian p-7"><h3 className="text-base font-normal">{t}</h3><p className="mt-2 text-sm leading-relaxed text-mist">{d}</p></div>
          ))}
        </div>
      </section>
    </>
  );
}
