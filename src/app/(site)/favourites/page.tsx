import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { FavouritesList } from "./favourites-client";

export const metadata: Metadata = { title: "Saved Cars", robots: { index: false, follow: true }, alternates: { canonical: "/favourites" } };

export default function FavouritesPage() {
  return (
    <>
      <PageHero eyebrow="Saved" title="Your saved cars" intro="Saved on this device only — no account needed." crumbs={[{ name: "Saved", path: "/favourites" }]} />
      <section className="container-site py-16"><FavouritesList /></section>
    </>
  );
}
