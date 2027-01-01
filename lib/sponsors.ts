import * as v from "valibot";

const httpsUrl = v.pipe(
  v.string(),
  v.trim(),
  v.maxLength(2048, "Bağlantı en fazla 2048 karakter olabilir."),
  v.url("Geçerli bir bağlantı girin."),
  v.startsWith("https://", "Bağlantı https:// ile başlamalı."),
);

export const sponsorSchema = v.object({
  id: v.optional(v.pipe(v.string(), v.uuid())),
  name: v.pipe(v.string(), v.trim(), v.nonEmpty("Sponsor adını girin."), v.maxLength(120)),
  website: httpsUrl,
  logo: httpsUrl,
  description: v.pipe(v.string(), v.trim(), v.nonEmpty("Açıklama girin."), v.maxLength(1000)),
});

export const sponsorsSchema = v.object({
  sponsors: v.array(sponsorSchema),
  removedIds: v.optional(v.array(v.pipe(v.string(), v.uuid()))),
});
export type Sponsor = v.InferOutput<typeof sponsorSchema>;
