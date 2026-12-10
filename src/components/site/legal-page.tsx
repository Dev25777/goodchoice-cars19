import { PageHero } from "./page-hero";
import { RichText } from "./rich-text";

export function LegalPage({ title, path, updated, body }: { title: string; path: string; updated: string; body: string }) {
  return (
    <>
      <PageHero eyebrow="Legal" title={title} intro={`Last updated ${updated}.`} crumbs={[{ name: title, path }]} />
      <section className="container-site py-20">
        <div className="mx-auto max-w-3xl"><RichText source={body} /></div>
      </section>
    </>
  );
}
