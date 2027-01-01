import { sql } from "drizzle-orm";
import { boolean, check, pgTable, smallint, text, timestamp } from "drizzle-orm/pg-core";

export const siteSettings = pgTable(
  "site_settings",
  {
    id: smallint("id").primaryKey().default(1),
    discord: text("discord").notNull(),
    instagram: text("instagram").notNull(),
    youtube: text("youtube").notNull(),
    linkedin: text("linkedin").notNull(),
    patreon: text("patreon").notNull(),
    volunteerForm: text("volunteerForm").notNull().default(""),
    volunteerRecruitment: boolean("volunteerRecruitment").notNull().default(false),
    updatedAt: timestamp("updatedAt", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [check("site_settings_singleton", sql`${table.id} = 1`)],
);
