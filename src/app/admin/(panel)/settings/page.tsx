import { requireUser } from "@/lib/admin";
import { can } from "@/lib/rbac";
import { redirect } from "next/navigation";
import { getSettings } from "@/lib/data/content";
import { AdminHeader, Card } from "@/components/admin/ui";
import { BusinessForm, MarketingForm } from "./settings-forms";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await requireUser();
  const business = can(user.role, "settings.business");
  const marketing = can(user.role, "settings.marketing");
  if (!business && !marketing) redirect("/admin/forbidden");
  const s = await getSettings();
  return (
    <>
      <AdminHeader title="Settings" description="Everything the website shows about the business. Changes go live within seconds." />
      <div className="space-y-10">
        {business && <Card title="Business, contact & hours"><BusinessForm b={s.business} /></Card>}
        {marketing && <Card title="Homepage banner, SEO, social & About"><MarketingForm s={s} /></Card>}
      </div>
    </>
  );
}
