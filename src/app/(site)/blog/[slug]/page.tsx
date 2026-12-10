import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPost, getPosts } from "@/lib/data/content";
import { PageHero } from "@/components/site/page-hero";
import { RichText } from "@/components/site/rich-text";
import { JsonLd } from "@/components/site/json-ld";
import { absoluteUrl } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };
export const revalidate = 600;

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPost((await params).slug);
  if (!p) return { title: "Guide not found" };
  return {
    title: p.seoTitle ?? p.title,
    description: p.seoDescription ?? p.excerpt ?? undefined,
    alternates: { canonical: `/blog/${p.slug}` },
    openGraph: { type: "article", title: p.title, description: p.excerpt ?? undefined, publishedTime: p.publishedAt ?? undefined, images: [p.coverImage ?? "/images/detail.webp"] },
  };
}

export default async function PostPage({ params }: Props) {
  const p = await getPost((await params).slug);
  if (!p) notFound();
  return (
    <>
      <PageHero eyebrow={p.tags.join(" · ") || "Guide"} title={p.title} intro={p.excerpt} crumbs={[{ name: "Guides", path: "/blog" }, { name: p.title, path: `/blog/${p.slug}` }]}>
        <p className="text-sm text-mist">{p.author} · {formatDate(p.publishedAt)}</p>
      </PageHero>
      <article className="container-site py-20">
        {p.coverImage && <div className="relative mb-16 aspect-[21/9] overflow-hidden"><Image src={p.coverImage} alt="" fill sizes="100vw" className="object-cover" /></div>}
        <div className="mx-auto max-w-2xl">
          <RichText source={p.content} />
          <p className="mt-16 border-t border-line pt-8"><Link href="/blog" className="link-underline text-[0.72rem] font-semibold tracking-[0.22em] text-gold uppercase">All guides</Link></p>
        </div>
      </article>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: p.title, description: p.excerpt, datePublished: p.publishedAt, dateModified: p.updatedAt, author: { "@type": "Organization", name: p.author }, publisher: { "@id": `${absoluteUrl("/")}#dealer` }, mainEntityOfPage: absoluteUrl(`/blog/${p.slug}`) }} />
    </>
  );
}
