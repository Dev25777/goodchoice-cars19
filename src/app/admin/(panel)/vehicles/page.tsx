import Image from "next/image";
import Link from "next/link";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/admin";
import { can } from "@/lib/rbac";
import { STATUS_LABELS, type VStatus } from "@/lib/labels";
import { cn, formatPrice } from "@/lib/utils";
import { AdminHeader, Badge, Empty, Table, btnGold, input } from "@/components/admin/ui";
import { toggleFlag } from "./actions";

export const metadata = { title: "Inventory" };

export default async function VehiclesAdmin({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requirePermission("vehicles.read");
  const sp = await searchParams;
  const status = sp.status && sp.status in STATUS_LABELS ? (sp.status as VStatus) : undefined;
  const q = sp.q?.trim().slice(0, 60);
  const archived = sp.archived === "1";
  const where: Prisma.VehicleWhereInput = {
    deletedAt: archived ? { not: null } : null,
    ...(status ? { status } : {}),
    ...(q ? { OR: [{ make: { contains: q, mode: "insensitive" } }, { model: { contains: q, mode: "insensitive" } }, { stockCode: { contains: q.toUpperCase() } }, { registrationNumber: { contains: q.toUpperCase().replace(/\s/g, "") } }] } : {}),
  };
  const rows = await prisma.vehicle.findMany({ where, orderBy: { createdAt: "desc" }, take: 200, include: { images: { where: { isCover: true }, take: 1 } } });
  const canPublish = can(user.role, "vehicles.publish");
  const canFeature = can(user.role, "vehicles.feature");

  return (
    <>
      <AdminHeader title="Inventory" description="Add, edit and publish vehicles. Sold vehicles leave the public inventory automatically and appear in the sold archive." actions={can(user.role, "vehicles.write") && <Link href="/admin/vehicles/new" className={btnGold}>Add vehicle</Link>} />
      <form className="mb-6 flex flex-wrap items-end gap-3" action="/admin/vehicles">
        <input name="q" defaultValue={q} placeholder="Make, model, stock ID or reg. no." className={cn(input, "max-w-xs")} />
        <select name="status" defaultValue={status ?? ""} className={cn(input, "max-w-48")}>
          <option value="">Any status</option>
          {Object.entries(STATUS_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm text-mist"><input type="checkbox" name="archived" value="1" defaultChecked={archived} className="accent-[#C6A66B]" /> Archived</label>
        <button className="border border-white/20 px-4 py-2.5 text-xs tracking-[0.16em] uppercase hover:border-gold">Filter</button>
      </form>
      {rows.length ? (
        <Table>
          <thead><tr><th></th><th>Stock ID</th><th>Vehicle</th><th>Price</th><th>Status</th><th>Website</th><th>Featured</th><th>Views</th><th>Enquiries</th></tr></thead>
          <tbody>
            {rows.map((v) => (
              <tr key={v.id}>
                <td className="w-20">
                  <div className="relative h-10 w-16 overflow-hidden bg-graphite">{v.images[0] && <Image src={v.images[0].url} alt="" fill sizes="64px" className="object-cover" />}</div>
                </td>
                <td className="font-mono text-xs text-mist">{v.stockCode}</td>
                <td>
                  <Link href={`/admin/vehicles/${v.id}`} className="text-white hover:text-gold">{v.manufacturingYear} {v.make} {v.model} {v.variant}</Link>
                  {v.isSample && <span className="ml-2"><Badge tone="muted">Sample</Badge></span>}
                </td>
                <td className="tabular">{formatPrice(v.price)}</td>
                <td><Badge tone={v.status === "AVAILABLE" ? "green" : v.status === "SOLD" ? "muted" : v.status === "RESERVED" ? "red" : "gold"}>{STATUS_LABELS[v.status as VStatus]}</Badge></td>
                <td>
                  <form action={toggleFlag}><input type="hidden" name="id" value={v.id} /><input type="hidden" name="flag" value="isPublished" />
                    <button disabled={!canPublish} className={cn("text-xs", v.isPublished ? "text-emerald-300" : "text-mist")}>{v.isPublished ? "Published" : "Hidden"}</button>
                  </form>
                </td>
                <td>
                  <form action={toggleFlag}><input type="hidden" name="id" value={v.id} /><input type="hidden" name="flag" value="isFeatured" />
                    <button disabled={!canFeature} className={cn("text-xs", v.isFeatured ? "text-gold" : "text-mist")} aria-label="Toggle featured">{v.isFeatured ? "★ Featured" : "☆"}</button>
                  </form>
                </td>
                <td className="text-mist tabular">{v.viewCount}</td>
                <td className="text-mist tabular">{v.enquiryCount}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      ) : <Empty>No vehicles match.</Empty>}
    </>
  );
}
