import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/site/page-hero";
import { getPosts } from "@/lib/data/content";
import { formatDate } from "@/lib/utils";
import { Em } from "@/components/ui/button";

export const revalidate = 600;
export const metadata = pageMetadata({ title: "Automotive Guides", description: "Practical guides on buying, selling and financing a used car in Belagavi and Karnataka, from Good Choice Cars.", path: "/blog" });

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <>
      <PageHero eyebrow="Guides" title={<>Notes from <Em>the showroom.</Em></>} intro="Plain-language guides to buying, selling and financing a pre-owned car." crumbs={[{ name: "Guides", path: "/blog" }]} />
      <section className="container-site py-20">
        <ul className="border-t border-line">
          {posts.map((p) => (
            <li key={p.id} className="border-b border-line">
              <Link href={`/blog/${p.slug}`} className="group grid gap-4 py-10 md:grid-cols-[10rem_1fr_auto] md:gap-12">
                <span className="text-sm text-mist tabular">{formatDate(p.publishedAt)}</span>
                <span>
                  <span className="block text-2xl font-light text-white transition-colors group-hover:text-gold sm:text-3xl">{p.title}</span>
                  {p.excerpt && <span className="mt-3 block max-w-2xl leading-relaxed text-mist">{p.excerpt}</span>}
                </span>
                <span className="text-[0.66rem] tracking-[0.22em] text-gold uppercase">{p.tags[0]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
