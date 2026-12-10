import { requireUser } from "@/lib/admin";
import { can, type Permission } from "@/lib/rbac";
import { ROLE_LABELS } from "@/lib/labels";
import { prisma } from "@/lib/db";
import { logoutAction } from "../actions-auth";
import { AdminNav } from "@/components/admin/nav";

export const dynamic = "force-dynamic";

const NAV: { href: string; label: string; perm: Permission }[] = [
  { href: "/admin", label: "Dashboard", perm: "dashboard.view" },
  { href: "/admin/vehicles", label: "Inventory", perm: "vehicles.read" },
  { href: "/admin/leads", label: "Leads", perm: "leads.read" },
  { href: "/admin/testimonials", label: "Testimonials", perm: "content.write" },
  { href: "/admin/faqs", label: "FAQs", perm: "content.write" },
  { href: "/admin/blog", label: "Guides", perm: "content.write" },
  { href: "/admin/settings", label: "Settings", perm: "settings.marketing" },
  { href: "/admin/users", label: "Team", perm: "users.manage" },
  { href: "/admin/audit", label: "Audit log", perm: "audit.read" },
];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const items = NAV.filter((n) => can(user.role, n.perm) || (n.perm === "settings.marketing" && can(user.role, "settings.business")));
  const unread = can(user.role, "leads.read_all")
    ? await prisma.notification.count({ where: { channel: "DASHBOARD", readAt: null } }).catch(() => 0)
    : 0;
  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[15rem_1fr]">
      <AdminNav items={items.map(({ href, label }) => ({ href, label, badge: href === "/admin/leads" && unread ? unread : undefined }))} user={{ name: user.name, role: ROLE_LABELS[user.role] }} logout={logoutAction} />
      <main className="min-w-0 px-5 py-10 sm:px-10 lg:px-14">{children}</main>
    </div>
  );
}
