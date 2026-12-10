import { getSettings } from "@/lib/data/content";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { FloatingWhatsApp } from "@/components/site/floating-whatsapp";
import { CompareTray } from "@/components/site/compare-tray";
import { JsonLd } from "@/components/site/json-ld";
import { autoDealerJsonLd } from "@/lib/seo";
import Link from "next/link";
import { ServiceWorkerRegister } from "@/components/site/sw-register";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { business: b, banner } = await getSettings();
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:bg-gold focus:px-4 focus:py-2 focus:text-obsidian">Skip to content</a>
      {banner.enabled && banner.text && (
        <div className="no-print relative z-[51] bg-burgundy text-center text-[0.72rem] tracking-[0.14em] text-white uppercase">
          {banner.href ? <Link href={banner.href} className="block px-4 py-2">{banner.text}</Link> : <p className="px-4 py-2">{banner.text}</p>}
        </div>
      )}
      <Header whatsapp={b.whatsapp} phone={b.phone} phoneDisplay={b.phoneDisplay} />
      <main id="main">{children}</main>
      <Footer b={b} />
      <FloatingWhatsApp number={b.whatsapp} />
      <CompareTray />
      <JsonLd data={autoDealerJsonLd(b)} />
      <ServiceWorkerRegister />
    </>
  );
}
