"use client";

import { useActionState } from "react";
import { savePost } from "../../content-actions";
import { F, keepValues, Message, SelectInput, Submit, TextArea, TextInput } from "@/components/admin/form";

type V = { id: string; title: string; slug: string; excerpt: string; content: string; tags: string; status: string; publishedAt: string; seoTitle: string; seoDescription: string; coverImage: string | null };

export function PostForm({ values }: { values?: V }) {
  const [state, action, pending] = useActionState(savePost, null);
  const e = (k: string) => state?.errors?.[k];
  return (
    <form onSubmit={keepValues(action)} className="grid gap-5 lg:grid-cols-[1fr_20rem]">
      {values && <input type="hidden" name="id" value={values.id} />}
      <div className="space-y-5">
        <F label="Title" name="title" error={e("title")}><TextInput name="title" defaultValue={values?.title} required /></F>
        <F label="Excerpt" name="excerpt"><TextArea name="excerpt" defaultValue={values?.excerpt} rows={2} /></F>
        <F label="Content" name="content" error={e("content")} hint="Blank line between paragraphs · ## Heading · - list item · **bold** · [link](https://…)"><TextArea name="content" defaultValue={values?.content} rows={22} className="font-mono" /></F>
      </div>
      <div className="space-y-5">
        <F label="Status" name="status"><SelectInput name="status" defaultValue={values?.status ?? "DRAFT"}><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option><option value="ARCHIVED">Archived</option></SelectInput></F>
        <F label="Publish date" name="publishedAt"><TextInput name="publishedAt" type="date" defaultValue={values?.publishedAt} /></F>
        <F label="URL slug" name="slug" error={e("slug")} hint="Leave empty to generate from the title"><TextInput name="slug" defaultValue={values?.slug} /></F>
        <F label="Tags" name="tags" hint="Comma separated"><TextInput name="tags" defaultValue={values?.tags} /></F>
        <F label="Cover image" name="cover" hint={values?.coverImage ? "A cover is set. Uploading replaces it." : undefined}><input id="cover" name="cover" type="file" accept="image/jpeg,image/png,image/webp" className="block text-sm text-mist" /></F>
        <F label="SEO title" name="seoTitle"><TextInput name="seoTitle" defaultValue={values?.seoTitle} /></F>
        <F label="SEO description" name="seoDescription"><TextArea name="seoDescription" defaultValue={values?.seoDescription} rows={3} /></F>
        <Submit pending={pending} className="w-full">Save guide</Submit>
        <Message state={state} />
      </div>
    </form>
  );
}
