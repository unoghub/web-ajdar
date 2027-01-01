import * as v from "valibot";

const linkSchema = v.pipe(
  v.string(),
  v.trim(),
  v.url("Geçerli bir bağlantı girin."),
  v.startsWith("https://", "Bir HTTPS bağlantısı girin."),
  v.maxLength(2048, "Bağlantı en fazla 2048 karakter olabilir."),
);

export const generalSettingsSchema = v.pipe(
  v.object({
    discord: linkSchema,
    instagram: linkSchema,
    youtube: linkSchema,
    linkedin: linkSchema,
    patreon: linkSchema,
    volunteerForm: v.union(
      [v.literal(""), v.pipe(v.string(), v.url())],
      "Geçerli bir bağlantı girin.",
    ),
    volunteerRecruitment: v.boolean(),
  }),
  v.forward(
    v.check(
      ({ volunteerRecruitment, volunteerForm }) => !volunteerRecruitment || !!volunteerForm,
      "Gönüllü alımı açıkken form bağlantısı girin.",
    ),
    ["volunteerForm"],
  ),
);

export type GeneralSettings = v.InferOutput<typeof generalSettingsSchema>;

export const defaultGeneralSettings: GeneralSettings = {
  discord: "https://discord.gg/z2mQmqufWq",
  instagram: "https://www.instagram.com/unoghub/",
  youtube: "https://www.youtube.com/@unoghub",
  linkedin: "https://tr.linkedin.com/company/unoghub",
  patreon: "https://www.patreon.com/cw/unoghub",
  volunteerForm: "",
  volunteerRecruitment: false,
};
