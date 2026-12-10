import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/admin";
import { AdminHeader, Badge, Card } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/form";
import { FaqForm } from "./faq-form";
import { deleteFaq } from "../content-actions";

export const metadata = { title: "FAQs" };

export default async function FaqsAdmin() {
  await requirePermission("content.write");
  const faqs = await prisma.faq.findMany({ orderBy: [{ category: "asc" }, { sortOrder: "asc" }] });
  return (
    <>
      <AdminHeader title="FAQs" description="Questions shown on the FAQ page, grouped by category, with FAQ structured data for search engines." />
      <div className="grid gap-8 xl:grid-cols-[1fr_26rem]">
        <div className="space-y-3">
          {faqs.map((f) => (
            <details key={f.id} className="border border-line bg-graphite/40 p-5">
              <summary className="flex cursor-pointer flex-wrap items-center gap-3 text-sm text-white"><Badge>{f.category}</Badge>{f.question}{!f.isPublished && <Badge tone="muted">Hidden</Badge>}</summary>
              <div className="mt-4"><FaqForm values={f} /></div>
              <form action={deleteFaq} className="mt-3"><input type="hidden" name="id" value={f.id} /><ConfirmButton message="Delete this FAQ?" className="text-xs text-[#e08a95]">Delete</ConfirmButton></form>
            </details>
          ))}
        </div>
        <Card title="Add FAQ"><FaqForm /></Card>
      </div>
    </>
  );
}
