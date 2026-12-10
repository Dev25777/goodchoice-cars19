import Link from "next/link";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/admin";
import { can } from "@/lib/rbac";
import { LEAD_CATEGORIES, leadScope, type LeadCategory } from "@/lib/admin-leads";
import { ENQUIRY_TYPE_LABELS, LEAD_SOURCE_LABELS, LEAD_STATUS_LABELS, type EType, type LStatus } from "@/lib/labels";
import { cn, formatDate } from "@/lib/utils";
import { AdminHeader, Badge, Empty, Pager, Table, input } from "@/components/admin/ui";
import { ManualLeadForm } from "./manual-lead-form";

export const metadata = { title: "Leads" };
const PER_PAGE = 30;

type Props = { searchParams: Promise<Record<string, string | undefined>> };

export default async function LeadsPage({ searchParams }: Props) {
  const user = await requirePermission("leads.read");
  const sp = await searchParams;
  const cat = sp.cat && sp.cat in LEAD_CATEGORIES ? (sp.cat as LeadCategory) : undefined;
  const status = sp.status && sp.status in LEAD_STATUS_LABELS ? (sp.status as LStatus) : undefined;
  const q = sp.q?.trim().slice(0, 60);
  const mine = sp.mine === "1";
  const page = Math.max(1, Number(sp.page) || 1);

  const where: Prisma.EnquiryWhereInput = {
    AND: [
      leadScope(user),
      cat ? { type: { in: [...LEAD_CATEGORIES[cat].types] } } : {},
      status ? { status } : {},
      mine ? { assignedToId: user.id } : {},
      q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { phone: { contains: q.replace(/\D/g, "") || q } }, { enquiryCode: { contains: q.toUpperCase() } }, { email: { contains: q, mode: "insensitive" } }] } : {},
    ],
  };
  const [rows, total, counts, vehicles] = await Promise.all([
    prisma.enquiry.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PER_PAGE, take: PER_PAGE, include: { vehicle: { select: { make: true, model: true } }, assignedTo: { select: { name: true } } } }),
    prisma.enquiry.count({ where }),
    prisma.enquiry.groupBy({ by: ["type"], where: { ...leadScope(user), status: { notIn: ["CONVERTED", "LOST"] } }, _count: true }),
    can(user.role, "leads.write") ? prisma.vehicle.findMany({ where: { deletedAt: null, status: { not: "SOLD" } }, select: { id: true, make: true, model: true, variant: true, stockCode: true }, orderBy: { make: "asc" } }) : [],
  ]);
  const openFor = (c: LeadCategory) => counts.filter((x) => (LEAD_CATEGORIES[c].types as readonly string[]).includes(x.type)).reduce((a, x) => a + x._count, 0);
  const qs = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams(Object.entries({ cat, status, q, mine: mine ? "1" : undefined, ...patch }).filter(([, v]) => v) as [string, string][]);
    return `/admin/leads${p.size ? `?${p}` : ""}`;
  };

  return (
    <>
      <AdminHeader title="Leads" description="Every enquiry from the website, WhatsApp, phone and walk-ins. Open a lead to update its status, assign it and log follow-ups." />
      <nav className="-mx-1 mb-6 flex flex-wrap gap-1" aria-label="Lead categories">
        <Link href={qs({ cat: undefined, page: undefined })} className={cn("px-3 py-2 text-xs tracking-[0.1em] uppercase", !cat ? "bg-gold text-obsidian" : "text-mist hover:text-white")}>All</Link>
        {(Object.keys(LEAD_CATEGORIES) as LeadCategory[]).map((c) => (
          <Link key={c} href={qs({ cat: c, page: undefined })} className={cn("px-3 py-2 text-xs tracking-[0.1em] uppercase", cat === c ? "bg-gold text-obsidian" : "text-mist hover:text-white")}>
            {LEAD_CATEGORIES[c].label} {openFor(c) > 0 && <span className="ml-1 tabular opacity-70">{openFor(c)}</span>}
          </Link>
        ))}
      </nav>
      <form className="mb-6 flex flex-wrap items-end gap-3" action="/admin/leads">
        {cat && <input type="hidden" name="cat" value={cat} />}
        <input name="q" defaultValue={q} placeholder="Search name, phone, email or ID" className={cn(input, "max-w-xs")} />
        <select name="status" defaultValue={status ?? ""} className={cn(input, "max-w-48")}>
          <option value="">Any status</option>
          {Object.entries(LEAD_STATUS_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm text-mist"><input type="checkbox" name="mine" value="1" defaultChecked={mine} className="accent-[#C6A66B]" /> Assigned to me</label>
        <button className="border border-white/20 px-4 py-2.5 text-xs tracking-[0.16em] uppercase hover:border-gold">Filter</button>
      </form>

      {rows.length ? (
        <Table>
          <thead><tr><th>Lead ID</th><th>Customer</th><th>Phone</th><th>Type</th><th>Vehicle</th><th>Source</th><th>Assigned</th><th>Follow-up</th><th>Status</th><th>Received</th></tr></thead>
          <tbody>
            {rows.map((e) => (
              <tr key={e.id}>
                <td><Link href={`/admin/leads/${e.id}`} className="font-mono text-xs text-gold-soft hover:underline">{e.enquiryCode}</Link></td>
                <td className="text-white">{e.name}</td>
                <td className="tabular"><a href={`tel:${e.phone}`} className="hover:text-gold">{e.phone}</a></td>
                <td>{ENQUIRY_TYPE_LABELS[e.type as EType]}</td>
                <td className="text-mist">{e.vehicle ? `${e.vehicle.make} ${e.vehicle.model}` : "—"}</td>
                <td className="text-mist">{LEAD_SOURCE_LABELS[e.source]}</td>
                <td className="text-mist">{e.assignedTo?.name ?? "—"}</td>
                <td className={e.followUpAt && e.followUpAt < new Date() ? "text-[#e08a95]" : "text-mist"}>{formatDate(e.followUpAt) ?? "—"}</td>
                <td><Badge tone={e.status === "NEW" ? "gold" : e.status === "CONVERTED" ? "green" : e.status === "LOST" ? "muted" : "neutral"}>{LEAD_STATUS_LABELS[e.status as LStatus]}</Badge></td>
                <td className="whitespace-nowrap text-mist">{formatDate(e.createdAt, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      ) : <Empty>No leads match.</Empty>}
      <Pager page={page} pages={Math.ceil(total / PER_PAGE)} href={(p) => qs({ page: String(p) })} />

      {can(user.role, "leads.write") && (
        <details className="mt-12 border border-line">
          <summary className="cursor-pointer px-6 py-4 text-[0.7rem] font-semibold tracking-[0.2em] uppercase">Add a phone / walk-in lead</summary>
          <div className="border-t border-line p-6"><ManualLeadForm vehicles={vehicles.map((v) => ({ id: v.id, label: `${v.make} ${v.model} ${v.variant ?? ""} · ${v.stockCode}` }))} /></div>
        </details>
      )}
    </>
  );
}
