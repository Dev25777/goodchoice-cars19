import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/admin";
import { AdminHeader, btnDanger } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/form";
import { PostForm } from "./post-form";
import { deletePost } from "../../content-actions";

export const metadata = { title: "Edit guide" };

export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("content.write");
  const { id } = await params;
  const post = await prisma.blogPost.findFirst({ where: { id, deletedAt: null } });
  if (!post) notFound();
  return (
    <>
      <AdminHeader back={{ href: "/admin/blog", label: "Guides" }} title={post ? "Edit guide" : "New guide"} actions={post && post.status === "PUBLISHED" ? <a href={`/blog/${post.slug}`} target="_blank" className="text-sm text-gold">View on site</a> : undefined} />
      <PostForm values={post ? { id: post.id, title: post.title, slug: post.slug, excerpt: post.excerpt ?? "", content: post.content, tags: post.tags.join(", "), status: post.status, publishedAt: post.publishedAt?.toISOString().slice(0, 10) ?? "", seoTitle: post.seoTitle ?? "", seoDescription: post.seoDescription ?? "", coverImage: post.coverImage } : undefined} />
      {post && (
        <form action={deletePost} className="mt-12 border-t border-line pt-6">
          <input type="hidden" name="id" value={post.id} />
          <ConfirmButton message="Delete this guide?" className={btnDanger}>Delete guide</ConfirmButton>
        </form>
      )}
    </>
  );
}
