import Link from "next/link";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/admin";
import { formatDate } from "@/lib/utils";
import { AdminHeader, Badge, Empty, Table, btnGold } from "@/components/admin/ui";

export const metadata = { title: "Guides" };

export default async function BlogAdmin() {
  await requirePermission("content.write");
  const posts = await prisma.blogPost.findMany({ where: { deletedAt: null }, orderBy: { updatedAt: "desc" } });
  return (
    <>
      <AdminHeader title="Guides" description="Automotive guides and articles. Write in plain paragraphs; use “## ” for headings and “- ” for lists." actions={<Link href="/admin/blog/new" className={btnGold}>New guide</Link>} />
      {posts.length ? (
        <Table>
          <thead><tr><th>Title</th><th>Status</th><th>Published</th><th>Updated</th></tr></thead>
          <tbody>{posts.map((p) => (
            <tr key={p.id}>
              <td><Link href={`/admin/blog/${p.id}`} className="text-white hover:text-gold">{p.title}</Link><p className="text-xs text-mist">/blog/{p.slug}</p></td>
              <td><Badge tone={p.status === "PUBLISHED" ? "green" : "muted"}>{p.status}</Badge></td>
              <td className="text-mist">{formatDate(p.publishedAt) ?? "—"}</td>
              <td className="text-mist">{formatDate(p.updatedAt)}</td>
            </tr>
          ))}</tbody>
        </Table>
      ) : <Empty>No guides yet.</Empty>}
    </>
  );
}
