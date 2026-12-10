import { pageMetadata, faqJsonLd } from "@/lib/seo";
import { PageHero } from "@/components/site/page-hero";
import { JsonLd } from "@/components/site/json-ld";
import { getFaqs } from "@/lib/data/content";
import { Em } from "@/components/ui/button";

export const revalidate = 600;
export const metadata = pageMetadata({ title: "Frequently Asked Questions", description: "Answers to common questions about buying, selling, exchanging and financing a pre-owned car with Good Choice Cars, Belagavi.", path: "/faq" });

export default async function FaqPage() {
  const faqs = await getFaqs();
  const groups = Object.entries(faqs.reduce<Record<string, typeof faqs>>((a, f) => ((a[f.category] ??= []).push(f), a), {}));
  return (
    <>
      <PageHero eyebrow="FAQ" title={<>Questions, <Em>answered.</Em></>} intro="Can’t find what you’re looking for? Message us on WhatsApp — a person will reply." crumbs={[{ name: "FAQ", path: "/faq" }]} />
      <section className="container-site grid gap-16 py-20 lg:grid-cols-[14rem_1fr]">
        <nav aria-label="FAQ categories" className="hidden lg:block">
          <ul className="sticky top-28 space-y-3 text-sm">
            {groups.map(([g]) => <li key={g}><a href={`#${g.toLowerCase()}`} className="text-mist hover:text-gold">{g}</a></li>)}
          </ul>
        </nav>
        <div className="space-y-16">
          {groups.map(([g, list]) => (
            <section key={g} id={g.toLowerCase()} className="scroll-mt-28">
              <p className="eyebrow">{g}</p>
              <div className="mt-6 border-t border-line">
                {list.map((f) => (
                  <details key={f.id} className="group border-b border-line">
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-6 text-lg text-white [&::-webkit-details-marker]:hidden">
                      {f.question}
                      <span className="mt-1 text-gold transition-transform duration-300 group-open:rotate-45" aria-hidden>+</span>
                    </summary>
                    <p className="max-w-3xl pb-7 leading-relaxed text-mist">{f.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>
      <JsonLd data={faqJsonLd(faqs)} />
    </>
  );
}
