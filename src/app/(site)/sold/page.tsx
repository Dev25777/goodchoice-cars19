import { listVehicles } from "@/lib/data/vehicles";
import { pageMetadata } from "@/lib/seo";
import { CollectionPage } from "@/components/inventory/collection-page";
import { Em } from "@/components/ui/button";
import Link from "next/link";

export const revalidate = 600;
export const metadata = pageMetadata({ title: "Sold Archive", description: "Cars recently sold by Good Choice Cars, Belagavi.", path: "/sold" });

export default async function SoldPage() {
  const items = await listVehicles({ sold: true, take: 60 });
  return (
    <CollectionPage
      eyebrow="Sold archive"
      title={<>Recently <Em>sold</Em></>}
      intro="Cars that have found their new owners. Looking for something similar? Tell us and we’ll keep an eye out."
      path="/sold"
      items={items}
      empty={<><p className="font-display text-2xl font-light text-white">The archive is being built.</p><p className="mt-4 text-mist">Sold cars will appear here. <Link href="/cars" className="text-gold">Browse available cars</Link>.</p></>}
    />
  );
}
