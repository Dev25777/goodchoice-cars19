import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/admin";
import { formatDate } from "@/lib/utils";
import { AdminHeader, Pager, Table, input } from "@/components/admin/ui";

export const metadata = { title: "Audit log" };
const PER = 50;

export default async function AuditPage({ searchParams }: { searchParams: Promise<{ page?: string; entity?: string }> }) {
  await requirePermission("audit.read");
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const where = sp.entity ? { entity: sp.entity } : {};
  const [rows, total, entities] = await Promise.all([
    prisma.auditLog.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PER, take: PER, include: { user: { select: { name: true } } } }),
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({ distinct: ["entity"], select: { entity: true } }),
  ]);
  return (
    <>
      <AdminHeader title="Audit log" description="Every change made in the console, with who made it and when." />
      <form className="mb-6 flex gap-3" action="/admin/audit">
        <select name="entity" defaultValue={sp.entity ?? ""} className={`${input} max-w-56`}>
          <option value="">All areas</option>
          {entities.map((e) => <option key={e.entity}>{e.entity}</option>)}
        </select>
        <button className="border border-white/20 px-4 py-2.5 text-xs tracking-[0.16em] uppercase hover:border-gold">Filter</button>
      </form>
      <Table>
        <thead><tr><th>When</th><th>Who</th><th>Action</th><th>Record</th><th>Details</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td className="whitespace-nowrap text-mist tabular">{formatDate(r.createdAt, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" })}</td>
              <td>{r.user?.name ?? "—"}</td>
              <td className="font-mono text-xs text-gold-soft">{r.action}</td>
              <td className="text-mist">{r.entity}{r.entityId ? ` · ${r.entityId.slice(0, 10)}` : ""}</td>
              <td className="max-w-md truncate font-mono text-xs text-mist">{r.meta ? JSON.stringify(r.meta) : ""}</td>
            </tr>
          ))}
        </tbody>
      </Table>
      <Pager page={page} pages={Math.ceil(total / PER)} href={(p) => `/admin/audit?page=${p}${sp.entity ? `&entity=${sp.entity}` : ""}`} />
    </>
  );
}
