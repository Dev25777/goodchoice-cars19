import Link from "next/link";
import type { ReactNode } from "react";
import type { VehicleCardData } from "@/lib/types";
import { PageHero } from "@/components/site/page-hero";
import { InventoryGrid } from "./inventory-grid";
import { waLink, WA_MESSAGES } from "@/lib/whatsapp";

export function CollectionPage({ eyebrow, title, intro, path, image, items, empty }: { eyebrow: string; title: ReactNode; intro: ReactNode; path: string; image?: string; items: VehicleCardData[]; empty?: ReactNode }) {
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} intro={intro} image={image} crumbs={[{ name: eyebrow, path }]} />
      <section className="container-site py-16 sm:py-20">
        <InventoryGrid
          items={items}
          empty={
            empty ?? (
              <>
                <p className="font-display text-2xl font-light text-white">Nothing in this collection right now.</p>
                <p className="mx-auto mt-4 max-w-md text-mist">Our stock changes every week. Tell us what you’re looking for and we’ll let you know when it arrives.</p>
                <div className="mt-8 flex flex-wrap justify-center gap-6 text-[0.72rem] font-semibold tracking-[0.2em] uppercase">
                  <Link href="/cars" className="link-underline text-gold">See all cars</Link>
                  <a href={waLink(WA_MESSAGES.general)} target="_blank" rel="noopener noreferrer" className="link-underline text-white">Ask on WhatsApp</a>
                </div>
              </>
            )
          }
        />
      </section>
    </>
  );
}
