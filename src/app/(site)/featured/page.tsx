import { listVehicles } from "@/lib/data/vehicles";
import { pageMetadata } from "@/lib/seo";
import { CollectionPage } from "@/components/inventory/collection-page";
import { Em } from "@/components/ui/button";

export const revalidate = 300;
export const metadata = pageMetadata({ title: "Featured Cars", description: "A selection of pre-owned cars chosen by the Good Choice Cars team in Belagavi.", path: "/featured" });

export default async function FeaturedPage() {
  const items = await listVehicles({ featured: true });
  return <CollectionPage eyebrow="Featured" title={<>Our <Em>selection</Em></>} intro="A handful of cars our team would point you to first — chosen for condition, value or simply because they’re good to drive." path="/featured" items={items} />;
}
