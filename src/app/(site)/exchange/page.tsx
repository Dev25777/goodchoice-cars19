import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/site/page-hero";
import { ExchangeForm } from "@/components/forms/exchange-form";
import { Em } from "@/components/ui/button";
import { listVehicles } from "@/lib/data/vehicles";
import { vehicleName } from "@/lib/whatsapp";

export const revalidate = 300;
export const metadata = pageMetadata({ title: "Exchange Your Car in Belagavi", description: "Exchange your current car for a pre-owned car from Good Choice Cars, Belagavi. Share your car’s details and the car you want — we’ll evaluate and explain the difference clearly.", path: "/exchange", image: "/images/detail.webp" });

export default async function ExchangePage() {
  const vehicles = (await listVehicles({ take: 100 })).filter((v) => !v.id.startsWith("sample-")).map((v) => ({ id: v.id, label: vehicleName(v) }));
  return (
    <>
      <PageHero eyebrow="Exchange" title={<>Upgrade <Em>Your Drive.</Em></>} intro="Tell us about the car you drive today and the one you’d like next. We’ll evaluate your car and explain the difference payable — clearly, with no pressure." image="/images/detail.webp" crumbs={[{ name: "Exchange", path: "/exchange" }]} />
      <section className="container-site py-20 sm:py-24">
        <div className="max-w-5xl"><ExchangeForm vehicles={vehicles} /></div>
      </section>
    </>
  );
}
