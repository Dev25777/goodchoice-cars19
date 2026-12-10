import Image from "next/image";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/site/page-hero";
import { ButtonLink, Em } from "@/components/ui/button";
import { getSettings } from "@/lib/data/content";
import { RichText } from "@/components/site/rich-text";

export const revalidate = 600;
export const metadata = pageMetadata({ title: "About Good Choice Cars, Belagavi", description: "Good Choice Cars has helped families in Belagavi buy, sell and exchange cars since 1986. Visit our showroom in Shivaji Nagar.", path: "/about", image: "/images/showroom.webp" });

export default async function AboutPage() {
  const { business: b, about } = await getSettings();
  return (
    <>
      <PageHero eyebrow="About us" title={<>A Belagavi name <Em>since {b.foundedYear}.</Em></>} crumbs={[{ name: "About", path: "/about" }]} />
      <section className="container-site grid gap-16 py-24 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <RichText source={about.story} className="prose-lux text-[1.15rem]" />
          <blockquote className="mt-14 border-l border-gold pl-8 font-serif text-3xl leading-snug text-white italic">{b.tagline}</blockquote>
        </div>
        <dl className="grid content-start gap-px bg-line lg:col-span-4 lg:col-start-9">
          {[
            ["Established", String(b.foundedYear)],
            ["Showroom", `${b.address.line2}, ${b.address.city}`],
            ["Open", b.hours.summary.replace("Open ", "")],
            ["Services", b.services.join(" · ")],
          ].map(([k, v]) => (
            <div key={k} className="bg-obsidian p-7"><dt className="text-[0.62rem] tracking-[0.24em] text-mist uppercase">{k}</dt><dd className="mt-2 text-white">{v}</dd></div>
          ))}
        </dl>
      </section>
      <section className="relative isolate overflow-hidden py-28">
        <Image src="/images/showroom.webp" alt="" fill sizes="100vw" className="-z-20 object-cover opacity-40" />
        <div className="absolute inset-0 -z-10 bg-obsidian/50" />
        <div className="container-site text-center">
          <h2 className="mx-auto max-w-3xl text-4xl font-light sm:text-5xl">Come and see the cars <Em>in person.</Em></h2>
          <div className="mt-10 flex justify-center gap-3"><ButtonLink href="/contact">Plan your visit</ButtonLink><ButtonLink href="/cars" variant="outline">Browse cars</ButtonLink></div>
        </div>
      </section>
    </>
  );
}
