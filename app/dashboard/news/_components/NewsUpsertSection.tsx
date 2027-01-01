"use client";

import type { JSONContent } from "@tiptap/core";
import { useState } from "react";
import { Field, Form, getInput, setInput, useForm } from "@formisch/react";
import * as v from "valibot";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { NewsContent } from "@/components/news-content";
import { client } from "@/lib/orpc";
import { PageTemplate } from "../../_components/PageTemplate";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const Editor = dynamic(() => import("@/components/editor").then((module) => module.Editor), {
  ssr: false,
  loading: () => (
    <div
      role="status"
      className="min-h-150 rounded-xl border border-border bg-background p-4 text-sm text-muted-foreground"
    >
      Editör yükleniyor…
    </div>
  ),
});

type NewsStatus = "draft" | "published" | "archived";

export interface NewsFormEntry {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  content: JSONContent;
  coverImageUrl: string | null;
  coverImageAlt: string | null;
  status: NewsStatus;
}

const emptyDocument: JSONContent = {
  type: "doc",
  content: [{ type: "paragraph" }],
};

const newsFormSchema = v.object({
  title: v.pipe(
    v.string(),
    v.trim(),
    v.minLength(1, "Başlık girin."),
    v.maxLength(200, "Başlık en fazla 200 karakter olabilir."),
  ),
  slug: v.pipe(
    v.string(),
    v.trim(),
    v.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Küçük harf, rakam ve tire kullanın."),
    v.maxLength(200, "URL kısa adı en fazla 200 karakter olabilir."),
  ),
  summary: v.pipe(
    v.string(),
    v.trim(),
    v.maxLength(1000, "Özet en fazla 1000 karakter olabilir."),
    v.transform((value) => value || null),
  ),
  coverImageUrl: v.pipe(
    v.string(),
    v.trim(),
    v.union([v.literal(""), v.pipe(v.string(), v.url())], "Geçerli bir görsel URL'si girin."),
    v.transform((value) => value || null),
  ),
  coverImageAlt: v.pipe(
    v.string(),
    v.trim(),
    v.maxLength(300, "Görsel açıklaması en fazla 300 karakter olabilir."),
    v.transform((value) => value || null),
  ),
  status: v.picklist(["draft", "published", "archived"], "Geçerli bir durum seçin."),
  content: v.pipe(
    v.custom<JSONContent>(
      (value) =>
        typeof value === "object" &&
        value !== null &&
        "type" in value &&
        value.type === "doc" &&
        "content" in value &&
        Array.isArray(value.content),
      "Geçerli bir haber içeriği girin.",
    ),
    v.transform((value) => ({ type: "doc" as const, content: value.content ?? [] })),
  ),
});

function FieldError({ id, errors }: { id: string; errors: [string, ...string[]] | null }) {
  return errors ? (
    <p id={id} role="alert" className="text-sm text-destructive">
      {errors[0]}
    </p>
  ) : null;
}

function makeSlug(title: string) {
  return title
    .toLocaleLowerCase("tr-TR")
    .replace(/ı/g, "i")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function NewsUpsertSection({ initialNews }: { initialNews?: NewsFormEntry }) {
  const router = useRouter();
  const form = useForm({
    schema: newsFormSchema,
    initialInput: {
      title: initialNews?.title ?? "",
      slug: initialNews?.slug ?? "",
      summary: initialNews?.summary ?? "",
      coverImageUrl: initialNews?.coverImageUrl ?? "",
      coverImageAlt: initialNews?.coverImageAlt ?? "",
      status: initialNews?.status ?? "draft",
      content: initialNews?.content ?? emptyDocument,
    },
  });

  const previewTitle = getInput(form, { path: ["title"] });
  const previewSummary = getInput(form, { path: ["summary"] });
  const [slugEdited, setSlugEdited] = useState(Boolean(initialNews));
  const saving = form.isSubmitting;

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function save(values: v.InferOutput<typeof newsFormSchema>) {
    setError("");
    setSuccess("");

    try {
      if (initialNews) {
        const updated = await client.newsRouter.update({ id: initialNews.id, ...values });
        setSuccess("Bülten kaydedildi.");
        if (updated.slug !== initialNews.slug) {
          router.replace(`/dashboard/news/${encodeURIComponent(updated.slug)}/edit`);
        }
      } else {
        const created = await client.newsRouter.create(values);
        router.replace(`/dashboard/news/${encodeURIComponent(created.slug)}/edit`);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Bülten kaydedilemedi.");
    }
  }

  return (
    <PageTemplate
      title={initialNews ? "Bülteni düzenle" : "Yeni bülten"}
      description="Bülten bilgilerini ve içeriğini düzenleyin."
      action={
        <Button type="submit" form="news-form" disabled={saving}>
          {saving ? "Kaydediliyor…" : "Kaydet"}
        </Button>
      }
    >
      <Form of={form} id="news-form" onSubmit={save} className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          <Field of={form} path={["title"]}>
            {(title) => (
              <div className="space-y-1.5">
                <label htmlFor="news-title" className="text-sm font-medium">
                  Başlık
                </label>
                <Input
                  {...title.props}
                  id="news-title"
                  aria-invalid={!!title.errors}
                  aria-describedby={title.errors ? "news-title-error" : undefined}
                  value={title.input ?? ""}
                  onChange={(event) => {
                    const nextTitle = event.target.value;
                    title.onChange(nextTitle);
                    if (!slugEdited) setInput(form, { path: ["slug"], input: makeSlug(nextTitle) });
                  }}
                  maxLength={200}
                  required
                  disabled={saving}
                />
                <FieldError id="news-title-error" errors={title.errors} />
              </div>
            )}
          </Field>

          <Field of={form} path={["slug"]}>
            {(slug) => (
              <div className="space-y-1.5">
                <label htmlFor="news-slug" className="text-sm font-medium">
                  URL kısa adı
                </label>
                <Input
                  {...slug.props}
                  id="news-slug"
                  aria-invalid={!!slug.errors}
                  aria-describedby={slug.errors ? "news-slug-error" : undefined}
                  value={slug.input ?? ""}
                  onChange={(event) => {
                    slug.onChange(event.target.value);
                    setSlugEdited(true);
                  }}
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  title="Küçük harf, rakam ve tire kullanın."
                  maxLength={200}
                  required
                  disabled={saving}
                />
                <FieldError id="news-slug-error" errors={slug.errors} />
              </div>
            )}
          </Field>

          <Field of={form} path={["summary"]}>
            {(summary) => (
              <div className="space-y-1.5 md:col-span-2">
                <label htmlFor="news-summary" className="text-sm font-medium">
                  Özet
                </label>
                <Textarea
                  {...summary.props}
                  id="news-summary"
                  aria-invalid={!!summary.errors}
                  aria-describedby={summary.errors ? "news-summary-error" : undefined}
                  value={summary.input ?? ""}
                  maxLength={1000}
                  rows={3}
                  disabled={saving}
                  className="w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                />
                <FieldError id="news-summary-error" errors={summary.errors} />
              </div>
            )}
          </Field>

          <Field of={form} path={["coverImageUrl"]}>
            {(coverImageUrl) => (
              <div className="space-y-1.5">
                <label htmlFor="news-cover-url" className="text-sm font-medium">
                  Kapak görseli URL'si
                </label>
                <Input
                  {...coverImageUrl.props}
                  id="news-cover-url"
                  aria-invalid={!!coverImageUrl.errors}
                  aria-describedby={coverImageUrl.errors ? "news-cover-url-error" : undefined}
                  type="url"
                  value={coverImageUrl.input ?? ""}
                  disabled={saving}
                />
                <FieldError id="news-cover-url-error" errors={coverImageUrl.errors} />
              </div>
            )}
          </Field>

          <Field of={form} path={["coverImageAlt"]}>
            {(coverImageAlt) => (
              <div className="space-y-1.5">
                <label htmlFor="news-cover-alt" className="text-sm font-medium">
                  Kapak görseli açıklaması
                </label>
                <Input
                  {...coverImageAlt.props}
                  id="news-cover-alt"
                  aria-invalid={!!coverImageAlt.errors}
                  aria-describedby={coverImageAlt.errors ? "news-cover-alt-error" : undefined}
                  value={coverImageAlt.input ?? ""}
                  maxLength={300}
                  disabled={saving}
                />
                <FieldError id="news-cover-alt-error" errors={coverImageAlt.errors} />
              </div>
            )}
          </Field>

          <Field of={form} path={["status"]}>
            {(status) => (
              <div className="space-y-1.5">
                <label htmlFor="news-status" className="text-sm font-medium">
                  Durum
                </label>
                <Select<NewsStatus>
                  name={status.props.name}
                  value={status.input}
                  onValueChange={(value) => {
                    if (value !== null) status.onChange(value);
                  }}
                  disabled={saving}
                  items={{ draft: "Taslak", published: "Yayında", archived: "Arşivlendi" }}
                >
                  <SelectTrigger
                    onFocus={status.props.onFocus}
                    onBlur={status.props.onBlur}
                    aria-invalid={!!status.errors}
                    aria-describedby={status.errors ? "news-status-error" : undefined}
                    id="news-status"
                    className="w-full"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Taslak</SelectItem>
                    <SelectItem value="published">Yayında</SelectItem>
                    <SelectItem value="archived">Arşivlendi</SelectItem>
                  </SelectContent>
                </Select>
                <FieldError id="news-status-error" errors={status.errors} />
              </div>
            )}
          </Field>
        </div>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        {success && (
          <p role="status" className="text-sm text-green-700">
            {success}
          </p>
        )}
      </Form>

      <Field of={form} path={["content"]}>
        {(content) => {
          const editorContent = (content.input as JSONContent | undefined) ?? emptyDocument;
          return (
            <>
              <Tabs defaultValue="editor" className="mt-6">
                <TabsList>
                  <TabsTrigger value="editor">Editör</TabsTrigger>
                  <TabsTrigger value="preview">Önizleme</TabsTrigger>
                </TabsList>
                <TabsContent value="editor">
                  <Editor
                    value={editorContent}
                    onChange={content.onChange}
                    disabled={saving}
                    className="min-h-150"
                  />
                </TabsContent>
                <TabsContent value="preview">
                  <div className="typeset typeset-article mx-auto max-w-[37em]">
                    <h1>{previewTitle || "Başlıksız bülten"}</h1>
                    {previewSummary && <p>{previewSummary}</p>}
                    <NewsContent content={editorContent} />
                  </div>
                </TabsContent>
              </Tabs>
              <FieldError id="news-content-error" errors={content.errors} />
            </>
          );
        }}
      </Field>
    </PageTemplate>
  );
}
