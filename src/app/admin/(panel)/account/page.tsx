import { requireUser } from "@/lib/admin";
import { ROLE_LABELS } from "@/lib/labels";
import { AdminHeader, Card } from "@/components/admin/ui";
import { ChangePasswordForm } from "../users/user-forms";

export const metadata = { title: "Account" };

export default async function AccountPage() {
  const user = await requireUser();
  return (
    <>
      <AdminHeader title="Your account" description={`${user.name} · ${user.email} · ${ROLE_LABELS[user.role]}`} />
      <Card title="Change password"><ChangePasswordForm /></Card>
    </>
  );
}
