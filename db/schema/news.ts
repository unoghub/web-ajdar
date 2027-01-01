import { relations } from "drizzle-orm";
import { index, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { staff } from "./staff";
import { user } from "./auth";

export const defaultNewsCategoryId = "00000000-0000-4000-8000-000000000001";

export const newsStatus = pgEnum("news_status", ["draft", "published", "archived"]);

export const category = pgTable("categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  createdAt: timestamp("createdAt", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updatedAt", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const news = pgTable(
  "news",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    summary: text("summary"),
    categoryId: uuid("categoryId")
      .notNull()
      .default(defaultNewsCategoryId)
      .references(() => category.id),
    content: text("content").notNull(),
    coverImageUrl: text("coverImageUrl"),
    coverImageAlt: text("coverImageAlt"),
    status: newsStatus("status").notNull().default("draft"),
    publishedAt: timestamp("publishedAt", { withTimezone: true }),
    authorId: uuid("authorId").references(() => staff.id, {
      onDelete: "set null",
    }),
    createdById: text("createdById").references(() => user.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("createdAt", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updatedAt", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("news_status_publishedAt_idx").on(table.status, table.publishedAt.desc()),
    index("news_authorId_idx").on(table.authorId),
    index("news_createdById_idx").on(table.createdById),
  ],
);

export const newsRelations = relations(news, ({ one }) => ({
  category: one(category, {
    fields: [news.categoryId],
    references: [category.id],
  }),
  author: one(staff, {
    fields: [news.authorId],
    references: [staff.id],
  }),
  createdBy: one(user, {
    fields: [news.createdById],
    references: [user.id],
  }),
}));

export const categoryRelations = relations(category, ({ many }) => ({
  news: many(news),
}));

export const staffRelations = relations(staff, ({ many }) => ({
  news: many(news),
}));
