import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/site/page-hero";
import { Em } from "@/components/ui/button";
import { getSettings, getTestimonials } from "@/lib/data/content";
import { TestimonialList } from "@/components/site/testimonial-list";

export const revalidate = 600;
export const metadata = pageMetadata({ title: "Customer Reviews & Testimonials", description: "What customers say about Good Choice Cars, Belagavi — genuine reviews from Google.", path: "/testimonials" });

export default async function TestimonialsPage() {
  const [items, { business: b }] = await Promise.all([getTestimonials(), getSettings()]);
  return (
    <>
      <PageHero eyebrow="Testimonials" title={<>In our customers’ <Em>words.</Em></>} intro={`Rated ${b.reviews.rating.toFixed(1)} out of 5 on ${b.reviews.source} from around ${b.reviews.count} reviews. We publish genuine reviews only.`} crumbs={[{ name: "Testimonials", path: "/testimonials" }]} />
      <section className="container-site py-20">
        <TestimonialList items={items} />
        <p className="mt-12 text-center">
          <a href={b.reviews.url} target="_blank" rel="noopener noreferrer" className="link-underline text-[0.72rem] font-semibold tracking-[0.22em] text-gold uppercase">Read all reviews on Google</a>
        </p>
      </section>
    </>
  );
}
