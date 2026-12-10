import Link from "next/link";
import { listVehicles } from "@/lib/data/vehicles";
import { pageMetadata } from "@/lib/seo";
import { CollectionPage } from "@/components/inventory/collection-page";
import { Em } from "@/components/ui/button";
import { waLink } from "@/lib/whatsapp";

export const revalidate = 300;
export const metadata = pageMetadata({ title: "Luxury Pre-Owned Cars in Belagavi", description: "Prestige and premium pre-owned cars at Good Choice Cars, Belagavi. Register your interest and we’ll contact you when the right car arrives.", path: "/luxury", image: "/images/showroom.webp" });

export default async function LuxuryPage() {
  const items = await listVehicles({ collection: "luxury" });
  return (
    <CollectionPage
      eyebrow="Luxury"
      title={<>The <Em>Luxury</Em> Collection</>}
      intro="Prestige marques and flagship trims, presented with the same candour as every car we sell."
      path="/luxury"
      image="/images/showroom.webp"
      items={items}
      empty={
        <>
          <p className="font-display text-2xl font-light text-white">Our luxury collection is curated as cars arrive.</p>
          <p className="mx-auto mt-4 max-w-lg text-mist">There are no luxury cars listed at the moment. Tell us the marque and model you have in mind, and we’ll reach out personally when a suitable car comes in.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-6 text-[0.72rem] font-semibold tracking-[0.2em] uppercase">
            <a href={waLink("Hello Good Choice Cars, I am looking for a luxury car. Please let me know when you have one available.")} target="_blank" rel="noopener noreferrer" className="link-underline text-gold">Register interest on WhatsApp</a>
            <Link href="/cars" className="link-underline text-white">See all cars</Link>
          </div>
        </>
      }
    />
  );
}
