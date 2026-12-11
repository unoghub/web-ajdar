import { ArrowRight } from "lucide-react";
import Image from "next/image";

const flagshipInteractive = {
  name: "Flagship Interactive",
  logo: "/assets/flagship-interactive.jpg",
  website: "https://flagship.gs/",
  games: ["Kebab Chefs!", "Hellbreak"],
};

const sponsors = [{ id: "flagship-primary", ...flagshipInteractive }];

export function SponsorsSection() {
  return (
    <div className="mx-auto max-w-480 px-4 sm:px-8 lg:px-12 pb-12">
      <div className="flex items-center gap-3 sm:gap-5">
        <span aria-hidden="true" className="h-px flex-1 bg-text-secondary/45" />
        <h2
          id="event-sponsors-heading"
          className="text-title text-center font-caveat text-3xl font-bold sm:text-4xl"
        >
          Etkinlik Sponsorlarımız
        </h2>
        <span aria-hidden="true" className="h-px flex-1 bg-text-secondary/45" />
      </div>

      <ul className="mt-7 grid grid-cols-1 gap-5 sm:mt-9 lg:grid-cols-2 lg:gap-8 xl:gap-11">
        {sponsors.map(({ id, name, logo, website, games }) => (
          <li
            key={id}
            className="flex flex-col items-start gap-4 rounded-3xl border border-[#a0ddff] border-b-[3px] bg-[#def3fb] px-5 pt-5 pb-3 sm:flex-row sm:gap-6 sm:px-6 sm:pt-5.5 lg:only:col-span-full lg:only:w-[calc(50%-1rem)] lg:only:justify-self-center xl:gap-8 xl:only:w-[calc(50%-1.375rem)]"
          >
            <Image
              src={logo}
              alt=""
              width={134}
              height={134}
              sizes="(min-width: 1280px) 134px, (min-width: 640px) 112px, 80px"
              className="size-20 shrink-0 rounded-2xl sm:size-28 sm:rounded-[22px] xl:size-[134px]"
            />
            <div className="flex flex-1 flex-col items-start">
              <h3 className="text-title font-sans text-xl font-extrabold sm:text-2xl">{name}</h3>
              <p className="text-text-secondary mt-2 font-dosis text-[15px] leading-[22px] font-medium">
                <strong>{games[0]}</strong> ve <strong>{games[1]}</strong> gibi bağımsız (indie) ve
                eşli oyunculu (co-op) oyunlarıyla tanınan bağımsız bir oyun geliştirme stüdyosu ve
                yayıncısıdır.
              </p>
              <a
                href={website}
                aria-label={`${name} sitesini ziyaret et`}
                className="mt-2.5 inline-flex min-h-10 items-center gap-2 rounded-full border border-[#a0d7ef] bg-[#caeaf8] px-[18px] font-dosis text-sm font-bold text-[#16476b] transition-colors hover:bg-[#b5e2f6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16476b]"
              >
                Ziyaret Et
                <ArrowRight aria-hidden="true" className="size-3" />
              </a>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
