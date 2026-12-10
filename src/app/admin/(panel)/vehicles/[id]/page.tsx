import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/admin";
import { can } from "@/lib/rbac";
import { DOC_TYPE_LABELS, IMAGE_CATEGORY_LABELS, STATUS_LABELS, type VStatus } from "@/lib/labels";
import { formatDate } from "@/lib/utils";
import { AdminHeader, Badge, Card, btnDanger, btnOutline, input } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/form";
import { VehicleForm } from "../vehicle-form";
import { archiveVehicle, changeStatus, documentAction, imageAction } from "../actions";
import { DocumentUpload, ImageUpload, InspectionForm } from "./media-forms";

export const metadata = { title: "Edit vehicle" };
const d = (x: Date | null) => (x ? x.toISOString().slice(0, 10) : null);

export default async function EditVehicle({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const user = await requirePermission("vehicles.read");
  const { id } = await params;
  const { created } = await searchParams;
  const v = await prisma.vehicle.findUnique({
    where: { id },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      documents: { orderBy: { createdAt: "desc" } },
      inspections: { orderBy: { createdAt: "desc" }, take: 1 },
      features: true,
      videos: { orderBy: { sortOrder: "asc" } },
      statusHistory: { orderBy: { createdAt: "desc" }, include: { changedBy: { select: { name: true } } } },
      _count: { select: { enquiries: true } },
    },
  });
  if (!v) notFound();
  const write = can(user.role, "vehicles.write");
  const insp = v.inspections[0];

  return (
    <>
      <AdminHeader
        back={{ href: "/admin/vehicles", label: "Inventory" }}
        title={`${v.manufacturingYear ?? ""} ${v.make} ${v.model} ${v.variant ?? ""}`.trim()}
        description={<span className="flex flex-wrap items-center gap-3"><span className="font-mono">{v.stockCode}</span><Badge>{STATUS_LABELS[v.status as VStatus]}</Badge>{v.isPublished ? <Badge tone="green">Published</Badge> : <Badge tone="muted">Hidden</Badge>}{v.deletedAt && <Badge tone="red">Archived</Badge>}<span>{v.viewCount} views · {v._count.enquiries} enquiries</span></span>}
        actions={<Link href={`/cars/${v.slug}`} target="_blank" className={btnOutline}>View on site</Link>}
      />
      {created && <p className="mb-8 border-l-2 border-emerald-400/60 bg-emerald-400/5 px-4 py-3 text-sm text-emerald-200">Vehicle created. Add photographs, documents and inspection details below.</p>}

      <div className="space-y-10">
        <Card title={`Photographs (${v.images.length})`}>
          {write && <ImageUpload vehicleId={v.id} />}
          {v.images.length > 0 && (
            <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {v.images.map((img, i) => (
                <li key={img.id} className="border border-line">
                  <div className="relative aspect-[4/3] bg-graphite">
                    <Image src={img.url} alt={img.alt ?? ""} fill sizes="240px" className="object-cover" />
                    {img.isCover && <span className="absolute top-2 left-2 bg-gold px-2 py-0.5 text-[0.6rem] font-semibold text-obsidian uppercase">Cover</span>}
                  </div>
                  {write && (
                    <div className="space-y-2 p-2 text-xs">
                      <form action={imageAction} className="flex gap-1">
                        <input type="hidden" name="imageId" value={img.id} /><input type="hidden" name="op" value="category" />
                        <select name="category" defaultValue={img.category} className={`${input} !py-1 text-xs`}>{Object.entries(IMAGE_CATEGORY_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
                        <button className="px-2 text-gold">Set</button>
                      </form>
                      <div className="flex flex-wrap gap-3 text-mist">
                        {!img.isCover && <form action={imageAction}><input type="hidden" name="imageId" value={img.id} /><input type="hidden" name="op" value="cover" /><button className="hover:text-white">Make cover</button></form>}
                        {i > 0 && <form action={imageAction}><input type="hidden" name="imageId" value={img.id} /><input type="hidden" name="op" value="up" /><button className="hover:text-white" aria-label="Move earlier">←</button></form>}
                        {i < v.images.length - 1 && <form action={imageAction}><input type="hidden" name="imageId" value={img.id} /><input type="hidden" name="op" value="down" /><button className="hover:text-white" aria-label="Move later">→</button></form>}
                        <form action={imageAction}><input type="hidden" name="imageId" value={img.id} /><input type="hidden" name="op" value="delete" /><ConfirmButton message="Delete this photo?" className="text-[#e08a95]">Delete</ConfirmButton></form>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>

        {write ? (
          <Card title="Details">
            <VehicleForm
              canPublish={can(user.role, "vehicles.publish")}
              canFeature={can(user.role, "vehicles.feature")}
              values={{
                id: v.id, make: v.make, model: v.model, variant: v.variant, bodyType: v.bodyType, manufacturingYear: v.manufacturingYear,
                registrationYear: v.registrationYear, registrationState: v.registrationState, registrationNumber: v.registrationNumber,
                kmDriven: v.kmDriven, ownerCount: v.ownerCount, rcVerified: v.rcVerified, fuelType: v.fuelType, transmission: v.transmission,
                engineCc: v.engineCc, location: v.location, exteriorColour: v.exteriorColour, interiorColour: v.interiorColour,
                insuranceType: v.insuranceType, price: v.price, negotiable: v.negotiable, status: v.status, isPublished: v.isPublished,
                isFeatured: v.isFeatured, isLuxury: v.isLuxury, isSample: v.isSample, description: v.description, condition: v.condition,
                serviceHistory: v.serviceHistory, accidentDeclaration: v.accidentDeclaration, knownDefects: v.knownDefects,
                seoTitle: v.seoTitle, seoDescription: v.seoDescription,
                insuranceValidTill: d(v.insuranceValidTill), registrationValidTill: d(v.registrationValidTill),
                highlights: v.highlights.join("\n"),
                features: v.features.map((f) => (f.group === "General" ? f.label : `${f.group}: ${f.label}`)).join("\n"),
                videos: v.videos.map((x) => x.url).join("\n"),
              }}
            />
          </Card>
        ) : (
          <Card title="Details"><p className="text-sm text-mist">You have read-only access to inventory.</p></Card>
        )}

        <div className="grid gap-10 xl:grid-cols-2">
          <Card title="Inspection">
            {write ? (
              <InspectionForm vehicleId={v.id} values={{ completed: insp?.completed ?? false, inspectedAt: d(insp?.inspectedAt ?? null) ?? "", inspectorName: insp?.inspectorName ?? "", summary: insp?.summary ?? "", isPublic: insp?.isPublic ?? false, reportUrl: insp?.reportUrl ?? null }} />
            ) : <p className="text-sm text-mist">{insp?.completed ? `Inspected ${formatDate(insp.inspectedAt)}` : "No completed inspection."}</p>}
            {insp?.reportUrl && <a href={insp.reportUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm text-gold">Open current report</a>}
          </Card>

          <Card title="Documents">
            {v.documents.length > 0 && (
              <ul className="mb-6 divide-y divide-line text-sm">
                {v.documents.map((doc) => (
                  <li key={doc.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <a href={doc.url} target="_blank" rel="noopener noreferrer" className="hover:text-gold">{DOC_TYPE_LABELS[doc.type as keyof typeof DOC_TYPE_LABELS]} — {doc.title}</a>
                    <span className="flex items-center gap-3 text-xs">
                      {doc.verified ? <Badge tone="green">Checked {formatDate(doc.verifiedAt)}</Badge> : <Badge tone="muted">Not checked</Badge>}
                      {doc.isPublic ? <Badge tone="gold">Public</Badge> : <Badge tone="muted">Internal</Badge>}
                      {write && (
                        <>
                          <form action={documentAction}><input type="hidden" name="documentId" value={doc.id} /><input type="hidden" name="op" value="verify" /><button className="text-mist hover:text-white">{doc.verified ? "Unmark" : "Mark checked"}</button></form>
                          <form action={documentAction}><input type="hidden" name="documentId" value={doc.id} /><input type="hidden" name="op" value="public" /><button className="text-mist hover:text-white">{doc.isPublic ? "Make internal" : "Make public"}</button></form>
                          <form action={documentAction}><input type="hidden" name="documentId" value={doc.id} /><input type="hidden" name="op" value="delete" /><ConfirmButton message="Delete this document?" className="text-[#e08a95]">Delete</ConfirmButton></form>
                        </>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {write && <DocumentUpload vehicleId={v.id} />}
            <p className="mt-4 text-xs text-mist">Public RC copies may reveal the registration number — keep RC files internal unless the number is masked.</p>
          </Card>
        </div>

        <div className="grid gap-10 xl:grid-cols-2">
          <Card title="Status history">
            {can(user.role, "vehicles.publish") && (
              <form action={changeStatus} className="mb-6 flex flex-wrap gap-3">
                <input type="hidden" name="id" value={v.id} />
                <select name="status" defaultValue={v.status} className={`${input} max-w-48`}>{Object.entries(STATUS_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
                <input name="note" placeholder="Note (optional)" className={`${input} max-w-64`} />
                <button className={btnOutline}>Change status</button>
              </form>
            )}
            <ol className="space-y-3 text-sm">
              {v.statusHistory.map((h) => (
                <li key={h.id} className="flex flex-wrap gap-3">
                  <span className="text-mist tabular">{formatDate(h.createdAt, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
                  <span className="text-white">{h.fromStatus ? `${STATUS_LABELS[h.fromStatus as VStatus]} → ` : ""}{STATUS_LABELS[h.toStatus as VStatus]}</span>
                  <span className="text-mist">{h.changedBy?.name ?? "System"}{h.note ? ` · ${h.note}` : ""}</span>
                </li>
              ))}
            </ol>
          </Card>
          {can(user.role, "vehicles.delete") && (
            <Card title="Archive">
              <p className="mb-4 text-sm text-mist">Archiving hides the vehicle everywhere but keeps its record, leads and history. It can be restored.</p>
              <form action={archiveVehicle}>
                <input type="hidden" name="id" value={v.id} />
                {v.deletedAt ? (<><input type="hidden" name="restore" value="1" /><button className={btnOutline}>Restore vehicle</button></>) : <ConfirmButton message="Archive this vehicle?" className={btnDanger}>Archive vehicle</ConfirmButton>}
              </form>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
