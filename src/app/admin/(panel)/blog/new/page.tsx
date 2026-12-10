import { requirePermission } from "@/lib/admin";
import { AdminHeader } from "@/components/admin/ui";
import { PostForm } from "../[id]/post-form";

export const metadata = { title: "New guide" };

export default async function NewPost() {
  await requirePermission("content.write");
  return (
    <>
      <AdminHeader back={{ href: "/admin/blog", label: "Guides" }} title="New guide" />
      <PostForm />
    </>
  );
}
