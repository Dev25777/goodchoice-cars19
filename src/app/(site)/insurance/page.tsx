import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/site/page-hero";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { Em, SectionHeading } from "@/components/ui/button";

export const metadata = pageMetadata({ title: "Car Insurance Renewal Assistance", description: "Help with car insurance renewal and transfer from Good Choice Cars, Belagavi. Premiums and cover are set by the insurer.", path: "/insurance" });

export default function InsurancePage() {
  return (
    <>
      <PageHero eyebrow="Insurance assistance" title={<>Insurance renewal, <Em>handled.</Em></>} intro="We help with renewing your car insurance and transferring a policy when a car changes hands. Premiums, cover and claims are decided by the insurer." crumbs={[{ name: "Insurance", path: "/insurance" }]} />
      <section className="container-site grid gap-16 py-20 sm:py-24 lg:grid-cols-2">
        <div>
          <SectionHeading eyebrow="What we help with" title="Three common needs" />
          <ul className="mt-10 border-t border-line">
            {[
              ["Renewal", "Renew before expiry to keep continuous cover and any eligible no-claim bonus."],
              ["Transfer on purchase", "When you buy a car, the existing policy is transferred to your name."],
              ["Choosing cover", "We explain the difference between comprehensive and third-party cover so you can decide."],
            ].map(([t, d]) => (
              <li key={t} className="border-b border-line py-6"><h3 className="text-lg font-normal">{t}</h3><p className="mt-2 text-mist">{d}</p></li>
            ))}
          </ul>
        </div>
        <div className="border border-line bg-graphite/40 p-8 sm:p-10">
          <p className="text-[0.7rem] font-semibold tracking-[0.24em] text-white uppercase">Request insurance help</p>
          <div className="mt-8"><EnquiryForm type="INSURANCE" fields={["email", "message"]} submitLabel="Request a call" messagePlaceholder="Car make & model, current policy expiry date…" /></div>
        </div>
      </section>
    </>
  );
}
