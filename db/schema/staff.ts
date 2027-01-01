import { pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const staffStatus = pgEnum("staff_status", ["active", "past"]);

export const staff = pgTable("staff", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  discordId: text("discordId").notNull().unique(),
  bio: text("bio"),
  status: staffStatus("status").notNull().default("past"),
  createdAt: timestamp("createdAt", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updatedAt", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});
