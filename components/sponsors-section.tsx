import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import type { Sponsor } from "@/lib/sponsors";

export function SponsorsSection({
  sponsors,
  discordUrl,
}: {
  sponsors: Sponsor[];
  discordUrl: string;
}) {
  const t = useTranslations("Sponsors");

  return (
    <div className="mx-auto max-w-480 px-4 sm:px-8 lg:px-12 pb-12">
      <div className="flex items-center gap-3 sm:gap-5">
        <span aria-hidden="true" className="h-px flex-1 bg-text-secondary/45" />
        <h2
          id="event-sponsors-heading"
          className="text-title text-center font-caveat text-3xl font-bold sm:text-4xl"
        >
          {sponsors.length ? t("heading") : t("invite")}
        </h2>
        <span aria-hidden="true" className="h-px flex-1 bg-text-secondary/45" />
      </div>

      {sponsors.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-4 text-center">
          <p className="text-lg font-medium text-text-secondary">{t("description")}</p>
          <a
            href={discordUrl}
            className="inline-flex items-center gap-2 rounded-xl bg-blurple px-5 py-3 font-bold text-white transition-colors hover:bg-blurple/90"
          >
            <Image src="/assets/discord.svg" alt="" width={22} height={22} />
            {t("contact")}
          </a>
        </div>
      ) : (
        <ul className="mt-7 grid grid-cols-1 gap-5 sm:mt-9 lg:grid-cols-2 lg:gap-8 xl:gap-11">
          {sponsors.map(({ id, name, logo, website, description }) => (
            <li
              key={id}
              className="flex flex-col items-start gap-4 rounded-3xl border border-[#a0ddff] border-b-[3px] bg-[#def3fb] px-5 pt-5 pb-3 sm:flex-row sm:gap-6 sm:px-6 sm:pt-5.5 lg:only:col-span-full lg:only:w-[calc(50%-1rem)] lg:only:justify-self-center xl:gap-8 xl:only:w-[calc(50%-1.375rem)]"
            >
              <Image
                src={logo}
                unoptimized
                alt=""
                width={134}
                height={134}
                className="size-20 shrink-0 rounded-2xl object-contain sm:size-28 sm:rounded-[22px] xl:size-[134px]"
              />
              <div className="flex min-w-0 flex-1 flex-col items-start wrap-anywhere">
                <h3 className="text-title font-sans text-xl font-extrabold sm:text-2xl">{name}</h3>
                <p className="text-text-secondary mt-2 font-dosis text-[15px] leading-[22px] font-medium">
                  {description}
                </p>
                <a
                  href={website}
                  aria-label={t("visitLabel", { name })}
                  className="mt-2.5 inline-flex min-h-10 items-center gap-2 rounded-full border border-[#a0d7ef] bg-[#caeaf8] px-[18px] font-dosis text-sm font-bold text-[#16476b] transition-colors hover:bg-[#b5e2f6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16476b]"
                >
                  {t("visit")}
                  <ArrowRight aria-hidden="true" className="size-3" />
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
