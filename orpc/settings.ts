import { db } from "@/db";
import { siteSettings, sponsors } from "@/db/schema";
import { defaultGeneralSettings, generalSettingsSchema } from "@/lib/general-settings";
import { sponsorsSchema } from "@/lib/sponsors";
import { eq, inArray } from "drizzle-orm";
import { procedure, protectedProcedure } from "./procedure";

export const settingsRouter = {
  getGeneralSettings: procedure.output(generalSettingsSchema).handler(async () => {
    return (await db.query.siteSettings.findFirst()) ?? defaultGeneralSettings;
  }),

  updateGeneralSettings: protectedProcedure
    .input(generalSettingsSchema)
    .handler(async ({ input }) => {
      await db
        .insert(siteSettings)
        .values(input)
        .onConflictDoUpdate({ target: siteSettings.id, set: input });

      return input;
    }),

  getSponsors: procedure
    .output(sponsorsSchema.entries.sponsors)
    .handler(async () => db.select().from(sponsors).orderBy(sponsors.position)),

  updateSponsors: protectedProcedure
    .input(sponsorsSchema)
    .output(sponsorsSchema)
    .handler(async ({ input }) => {
      return db.transaction(async (tx) => {
        if (input.removedIds?.length) {
          await tx.delete(sponsors).where(inArray(sponsors.id, input.removedIds));
        }

        for (const [position, { id, ...sponsor }] of input.sponsors.entries()) {
          const values = { ...sponsor, position };
          if (id) {
            await tx.update(sponsors).set(values).where(eq(sponsors.id, id));
          } else {
            await tx.insert(sponsors).values(values);
          }
        }

        return { sponsors: await tx.select().from(sponsors).orderBy(sponsors.position) };
      });
    }),
};
