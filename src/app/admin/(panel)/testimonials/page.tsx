import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/admin";
import { formatDate } from "@/lib/utils";
import { AdminHeader, Badge, Card } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/form";
import { TestimonialForm } from "./testimonial-form";
import { deleteTestimonial } from "../content-actions";

export const metadata = { title: "Testimonials" };

export default async function TestimonialsAdmin() {
  await requirePermission("content.write");
  const items = await prisma.testimonial.findMany({ where: { deletedAt: null }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] });
  return (
    <>
      <AdminHeader title="Testimonials" description="Publish genuine reviews only. Copy text exactly as the customer wrote it, and add photographs only with recorded consent." />
      <div className="grid gap-8 xl:grid-cols-[1fr_26rem]">
        <div className="space-y-4">
          {items.map((t) => (
            <Card key={t.id}>
              <div className="flex flex-wrap items-center gap-3 text-xs text-mist">
                <span className="text-sm text-white">{t.authorName}</span>{t.location && <span>{t.location}</span>}
                {t.rating && <span>{t.rating}/5</span>}<Badge>{t.source}</Badge>{t.isPublished ? <Badge tone="green">Published</Badge> : <Badge tone="muted">Hidden</Badge>}
                <span>{formatDate(t.reviewDate)}</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-white/85">{t.body}</p>
              <details className="mt-4">
                <summary className="cursor-pointer text-xs text-gold">Edit</summary>
                <div className="mt-4"><TestimonialForm values={{ ...t, reviewDate: t.reviewDate?.toISOString().slice(0, 10) ?? "" }} /></div>
              </details>
              <form action={deleteTestimonial} className="mt-3"><input type="hidden" name="id" value={t.id} /><ConfirmButton message="Remove this testimonial?" className="text-xs text-[#e08a95]">Remove</ConfirmButton></form>
            </Card>
          ))}
        </div>
        <Card title="Add testimonial"><TestimonialForm /></Card>
      </div>
    </>
  );
}
