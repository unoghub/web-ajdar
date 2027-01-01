import { integer, pgTable, text, uuid } from "drizzle-orm/pg-core";

export const sponsors = pgTable("sponsors", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  website: text("website").notNull(),
  logo: text("logo").notNull(),
  description: text("description").notNull(),
  position: integer("position").notNull(),
});
