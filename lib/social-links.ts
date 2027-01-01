import * as v from "valibot";

function socialUrl(...domains: string[]) {
  return v.pipe(
    v.string(),
    v.trim(),
    v.url("Geçerli bir bağlantı girin."),
    v.transform((value) => new URL(value)),
    v.check(
      ({ protocol, hostname, port, username, password }) =>
        protocol === "https:" &&
        !port &&
        !username &&
        !password &&
        domains.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`)),
      `${domains.join(" veya ")} için bir HTTPS bağlantısı girin.`,
    ),
    v.transform((url) => url.href),
    v.maxLength(2048, "Bağlantı en fazla 2048 karakter olabilir."),
  );
}

export const socialLinksSchema = v.object({
  discord: socialUrl("discord.gg", "discord.com"),
  instagram: socialUrl("instagram.com"),
  youtube: socialUrl("youtube.com", "youtu.be"),
  linkedin: socialUrl("linkedin.com", "lnkd.in"),
  patreon: socialUrl("patreon.com"),
});

export type SocialLinks = v.InferOutput<typeof socialLinksSchema>;

export const defaultSocialLinks: SocialLinks = {
  discord: "https://discord.gg/z2mQmqufWq",
  instagram: "https://www.instagram.com/unoghub/",
  youtube: "https://www.youtube.com/@unoghub",
  linkedin: "https://tr.linkedin.com/company/unoghub",
  patreon: "https://www.patreon.com/cw/unoghub",
};
