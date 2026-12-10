import Link from "next/link";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/admin";
import { can } from "@/lib/rbac";
import { ENQUIRY_TYPE_LABELS, LEAD_STATUS_LABELS, type EType, type LStatus } from "@/lib/labels";
import { formatDate, formatNumber } from "@/lib/utils";
import { AdminHeader, Badge, Card, Empty, Stat, Table } from "@/components/admin/ui";
import { leadScope } from "@/lib/admin-leads";
import { markNotificationsRead } from "./leads/actions";

export const metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const user = await requirePermission("dashboard.view");
  const scope = leadScope(user);
  const live = { deletedAt: null };
  const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const endOfToday = new Date(new Date().setHours(23, 59, 59, 999));
  const showLeads = can(user.role, "leads.read");

  const [total, available, reserved, sold, comingSoon, newLeads, pending, testDrives, sellLeads, exchangeLeads, monthLeads, views, mostViewed, mostEnquired, due, recent, notes] = await Promise.all([
    prisma.vehicle.count({ where: live }),
    prisma.vehicle.count({ where: { ...live, status: "AVAILABLE" } }),
    prisma.vehicle.count({ where: { ...live, status: "RESERVED" } }),
    prisma.vehicle.count({ where: { ...live, status: "SOLD" } }),
    prisma.vehicle.count({ where: { ...live, status: { in: ["COMING_SOON", "UNDER_INSPECTION"] } } }),
    prisma.enquiry.count({ where: { ...scope, status: "NEW" } }),
    prisma.enquiry.count({ where: { ...scope, status: { notIn: ["CONVERTED", "LOST"] } } }),
    prisma.enquiry.count({ where: { ...scope, type: { in: ["TEST_DRIVE", "SHOWROOM_VISIT"] }, status: { notIn: ["CONVERTED", "LOST"] } } }),
    prisma.enquiry.count({ where: { ...scope, type: "SELL", status: { notIn: ["CONVERTED", "LOST"] } } }),
    prisma.enquiry.count({ where: { ...scope, type: "EXCHANGE", status: { notIn: ["CONVERTED", "LOST"] } } }),
    prisma.enquiry.count({ where: { ...scope, createdAt: { gte: startOfMonth } } }),
    prisma.vehicle.aggregate({ where: live, _sum: { viewCount: true } }),
    prisma.vehicle.findMany({ where: { ...live, viewCount: { gt: 0 } }, orderBy: { viewCount: "desc" }, take: 5, select: { id: true, make: true, model: true, variant: true, viewCount: true } }),
    prisma.vehicle.findMany({ where: { ...live, enquiryCount: { gt: 0 } }, orderBy: { enquiryCount: "desc" }, take: 5, select: { id: true, make: true, model: true, variant: true, enquiryCount: true } }),
    showLeads ? prisma.enquiry.findMany({ where: { ...scope, followUpAt: { lte: endOfToday }, status: { notIn: ["CONVERTED", "LOST"] } }, orderBy: { followUpAt: "asc" }, take: 8 }) : [],
    showLeads ? prisma.enquiry.findMany({ where: scope, orderBy: { createdAt: "desc" }, take: 8, include: { vehicle: { select: { make: true, model: true } } } }) : [],
    can(user.role, "leads.read_all") ? prisma.notification.findMany({ where: { channel: "DASHBOARD", readAt: null }, orderBy: { createdAt: "desc" }, take: 6 }) : [],
  ]);

  return (
    <>
      <AdminHeader title={`Good ${new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"}, ${user.name.split(" ")[0]}`} description={formatDate(new Date(), { weekday: "long", day: "numeric", month: "long", year: "numeric" }) ?? undefined} />

      <p className="eyebrow mb-4">Inventory</p>
      <div className="grid grid-cols-2 gap-px bg-line md:grid-cols-5">
        <Stat label="Total inventory" value={total} href="/admin/vehicles" />
        <Stat label="Available" value={available} href="/admin/vehicles?status=AVAILABLE" />
        <Stat label="Reserved" value={reserved} href="/admin/vehicles?status=RESERVED" />
        <Stat label="Sold" value={sold} href="/admin/vehicles?status=SOLD" />
        <Stat label="Coming / inspection" value={comingSoon} />
      </div>

      {showLeads && (
        <>
          <p className="eyebrow mt-12 mb-4">Leads {scope.OR ? "(yours & unassigned)" : ""}</p>
          <div className="grid grid-cols-2 gap-px bg-line md:grid-cols-6">
            <Stat label="New enquiries" value={newLeads} href="/admin/leads?status=NEW" />
            <Stat label="Pending" value={pending} href="/admin/leads" />
            <Stat label="Test drives & visits" value={testDrives} href="/admin/leads?cat=testdrive" />
            <Stat label="Sell-car leads" value={sellLeads} href="/admin/leads?cat=sell" />
            <Stat label="Exchange" value={exchangeLeads} href="/admin/leads?cat=exchange" />
            <Stat label="This month" value={monthLeads} />
          </div>
        </>
      )}

      <div className="mt-12 grid gap-8 xl:grid-cols-3">
        <Card title="Website engagement">
          <p className="font-display text-4xl font-light text-white tabular">{formatNumber(views._sum.viewCount ?? 0)}</p>
          <p className="mt-1 text-sm text-mist">Vehicle page views (all time, one per visitor session)</p>
          <p className="mt-5 text-xs leading-relaxed text-mist">Monthly website visitors are reported in Google Analytics 4 once a Measurement ID is added in Settings → SEO.</p>
        </Card>
        <Card title="Most viewed">
          {mostViewed.length ? (
            <ol className="space-y-2 text-sm">{mostViewed.map((v) => <li key={v.id} className="flex justify-between"><Link href={`/admin/vehicles/${v.id}`} className="hover:text-gold">{v.make} {v.model} {v.variant}</Link><span className="text-mist tabular">{v.viewCount}</span></li>)}</ol>
          ) : <p className="text-sm text-mist">No views recorded yet.</p>}
        </Card>
        <Card title="Most enquired">
          {mostEnquired.length ? (
            <ol className="space-y-2 text-sm">{mostEnquired.map((v) => <li key={v.id} className="flex justify-between"><Link href={`/admin/vehicles/${v.id}`} className="hover:text-gold">{v.make} {v.model} {v.variant}</Link><span className="text-mist tabular">{v.enquiryCount}</span></li>)}</ol>
          ) : <p className="text-sm text-mist">No vehicle enquiries yet.</p>}
        </Card>
      </div>

      {showLeads && (
        <div className="mt-8 grid gap-8 xl:grid-cols-[2fr_1fr]">
          <Card title="Latest enquiries" actions={<Link href="/admin/leads" className="text-xs text-gold">All leads</Link>}>
            {recent.length ? (
              <Table>
                <thead><tr><th>ID</th><th>Customer</th><th>Type</th><th>Vehicle</th><th>Status</th><th>Received</th></tr></thead>
                <tbody>
                  {recent.map((e) => (
                    <tr key={e.id}>
                      <td><Link href={`/admin/leads/${e.id}`} className="font-mono text-xs text-gold-soft hover:underline">{e.enquiryCode}</Link></td>
                      <td>{e.name}</td>
                      <td>{ENQUIRY_TYPE_LABELS[e.type as EType]}</td>
                      <td className="text-mist">{e.vehicle ? `${e.vehicle.make} ${e.vehicle.model}` : "—"}</td>
                      <td><Badge tone={e.status === "NEW" ? "gold" : "neutral"}>{LEAD_STATUS_LABELS[e.status as LStatus]}</Badge></td>
                      <td className="text-mist">{formatDate(e.createdAt, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            ) : <Empty>No enquiries yet. They’ll appear here the moment a customer submits a form.</Empty>}
          </Card>
          <div className="space-y-8">
            <Card title="Follow-ups due">
              {due.length ? (
                <ul className="space-y-3 text-sm">{due.map((e) => <li key={e.id} className="flex justify-between gap-3"><Link href={`/admin/leads/${e.id}`} className="hover:text-gold">{e.name}</Link><span className={e.followUpAt! < new Date(new Date().setHours(0, 0, 0, 0)) ? "text-[#e08a95]" : "text-mist"}>{formatDate(e.followUpAt)}</span></li>)}</ul>
              ) : <p className="text-sm text-mist">Nothing due today.</p>}
            </Card>
            {notes.length > 0 && (
              <Card title="Notifications" actions={<form action={markNotificationsRead}><button className="text-xs text-gold">Mark all read</button></form>}>
                <ul className="space-y-3 text-sm">{notes.map((n) => <li key={n.id}><Link href={n.enquiryId ? `/admin/leads/${n.enquiryId}` : "#"} className="hover:text-gold">{n.title}</Link><p className="text-xs text-mist">{formatDate(n.createdAt, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p></li>)}</ul>
              </Card>
            )}
          </div>
        </div>
      )}
    </>
  );
}
