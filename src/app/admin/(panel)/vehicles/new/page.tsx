import { requirePermission } from "@/lib/admin";
import { can } from "@/lib/rbac";
import { AdminHeader } from "@/components/admin/ui";
import { VehicleForm } from "../vehicle-form";

export const metadata = { title: "Add vehicle" };

export default async function NewVehicle() {
  const user = await requirePermission("vehicles.write");
  return (
    <>
      <AdminHeader back={{ href: "/admin/vehicles", label: "Inventory" }} title="Add vehicle" description="Fill in what you know — empty fields show as “On request” on the website. You can add photographs, documents and inspection details after saving." />
      <VehicleForm canPublish={can(user.role, "vehicles.publish")} canFeature={can(user.role, "vehicles.feature")} />
    </>
  );
}
