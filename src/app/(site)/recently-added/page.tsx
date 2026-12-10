import { listVehicles } from "@/lib/data/vehicles";
import { pageMetadata } from "@/lib/seo";
import { CollectionPage } from "@/components/inventory/collection-page";
import { Em } from "@/components/ui/button";

export const revalidate = 300;
export const metadata = pageMetadata({ title: "Recently Added Used Cars in Belagavi", description: "The newest pre-owned cars to arrive at Good Choice Cars, Belagavi — listed in the order they came in.", path: "/recently-added" });

export default async function RecentlyAddedPage() {
  const items = await listVehicles({ take: 24, sort: "recent" });
  return <CollectionPage eyebrow="Recently added" title={<>New to <Em>the showroom</Em></>} intro="The latest arrivals, newest first. Good cars tend not to wait — if one catches your eye, message us." path="/recently-added" items={items} />;
}
