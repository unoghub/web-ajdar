import { news } from "@/db/schema/news";
import {
  compileFilters,
  createFilterInputSchema,
  defineFilter,
  defineFilters,
  type FilterAdapter,
  type FilterOption,
  type InferFilterValues,
} from "@/lib/filters";
import { and, asc, desc, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import * as v from "valibot";

type OptionsContext = { categories: FilterOption[]; years: FilterOption[] };

export const publishedNewsFilters = defineFilters({
  search: defineFilter({
    schema: v.pipe(v.string(), v.trim(), v.maxLength(200)),
    metadata: { type: "text", label: "", placeholder: "Bültende ara…" },
    isEmpty: (value) => value.length === 0,
  }),
  categories: defineFilter({
    schema: v.pipe(
      v.array(v.pipe(v.string(), v.uuid())),
      v.transform((ids) => [...new Set(ids)]),
    ),
    metadata: { type: "multi-select", label: "Kategoriler" },
    options: (context: OptionsContext) => context.categories,
    isEmpty: (value) => value.length === 0,
  }),
  year: defineFilter({
    schema: v.pipe(v.string(), v.regex(/^[1-9]\d{3}$/)),
    metadata: { type: "single-select", label: "Yayın yılı" },
    options: (context: OptionsContext) => context.years,
  }),
});

export type PublishedNewsFilterValues = InferFilterValues<typeof publishedNewsFilters>;

export const newsSortSchema = v.picklist(["newest", "oldest", "title-asc", "title-desc"]);
export type NewsSort = v.InferOutput<typeof newsSortSchema>;

export const newsSorting = {
  defaultValue: "newest" as const,
  options: [
    { value: "newest" as const, label: "En yeniden en eskiye" },
    { value: "oldest" as const, label: "En eskiden en yeniye" },
    { value: "title-asc" as const, label: "Başlık: A–Z" },
    { value: "title-desc" as const, label: "Başlık: Z–A" },
  ],
};

export const publishedNewsInputSchema = v.optionalAsync(
  v.strictObjectAsync({
    filters: v.optionalAsync(createFilterInputSchema(publishedNewsFilters), {}),
    sort: v.optional(newsSortSchema, newsSorting.defaultValue),
  }),
);

export const publicationYear = sql<number>`extract(year from timezone('Europe/Istanbul', ${news.publishedAt}))::integer`;

const adapter: FilterAdapter<typeof publishedNewsFilters, SQL> = {
  handlers: {
    search: (value) => {
      const pattern = `%${value.replace(/[\\%_]/g, "\\$&")}%`;
      return or(ilike(news.title, pattern), ilike(news.summary, pattern))!;
    },
    categories: (ids) => inArray(news.categoryId, ids),
    year: (year) => sql`${publicationYear} = ${Number(year)}`,
  },
  and: (conditions) => and(...conditions)!,
};

export function compilePublishedNewsFilters(values: PublishedNewsFilterValues) {
  return compileFilters(publishedNewsFilters, values, adapter);
}

export function publishedNewsOrder(sort: NewsSort) {
  switch (sort) {
    case "oldest":
      return [sql`${news.publishedAt} asc nulls last`, asc(news.id)];
    case "title-asc":
      return [asc(news.title), asc(news.id)];
    case "title-desc":
      return [desc(news.title), asc(news.id)];
    case "newest":
      return [sql`${news.publishedAt} desc nulls last`, asc(news.id)];
  }
}
