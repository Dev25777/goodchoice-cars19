import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/admin";
import { ROLE_LABELS, type RoleKey } from "@/lib/labels";
import { ROLE_PERMISSIONS, PERMISSIONS } from "@/lib/rbac";
import { formatDate } from "@/lib/utils";
import { AdminHeader, Badge, Card, Table, input } from "@/components/admin/ui";
import { updateUser } from "./actions";
import { CreateUserForm, ResetPasswordForm } from "./user-forms";

export const metadata = { title: "Team" };

export default async function UsersPage() {
  const me = await requirePermission("users.manage");
  const users = await prisma.user.findMany({ where: { deletedAt: null }, include: { role: true }, orderBy: { createdAt: "asc" } });
  return (
    <>
      <AdminHeader title="Team" description="Who can sign in to the console, and what each role can do." />
      <Table>
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Last sign-in</th><th></th></tr></thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td className="text-white">{u.name}{u.id === me.id && <span className="ml-2 text-xs text-mist">(you)</span>}</td>
              <td className="text-mist">{u.email}</td>
              <td>
                {u.id === me.id ? ROLE_LABELS[u.role.name as RoleKey] : (
                  <form action={updateUser} className="flex gap-2">
                    <input type="hidden" name="id" value={u.id} /><input type="hidden" name="op" value="role" />
                    <select name="role" defaultValue={u.role.name} className={`${input} !py-1.5`}>{Object.entries(ROLE_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
                    <button className="text-xs text-gold">Save</button>
                  </form>
                )}
              </td>
              <td>{u.isActive ? <Badge tone="green">Active</Badge> : <Badge tone="muted">Disabled</Badge>}</td>
              <td className="text-mist">{formatDate(u.lastLoginAt, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) ?? "Never"}</td>
              <td>
                {u.id !== me.id && (
                  <div className="flex items-center gap-4">
                    <form action={updateUser}><input type="hidden" name="id" value={u.id} /><input type="hidden" name="op" value="toggle" /><button className="text-xs text-mist hover:text-white">{u.isActive ? "Disable" : "Enable"}</button></form>
                    <details><summary className="cursor-pointer text-xs text-mist">Reset password</summary><div className="mt-2 w-64"><ResetPasswordForm id={u.id} /></div></details>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
      <div className="mt-10 grid gap-8 xl:grid-cols-2">
        <Card title="Add team member"><CreateUserForm /></Card>
        <Card title="What each role can do">
          <ul className="space-y-4 text-sm">
            {(Object.keys(ROLE_PERMISSIONS) as RoleKey[]).map((r) => (
              <li key={r}><p className="text-white">{ROLE_LABELS[r]}</p><p className="mt-1 text-xs leading-relaxed text-mist">{ROLE_PERMISSIONS[r].map((p) => PERMISSIONS[p]).join(" · ")}</p></li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
