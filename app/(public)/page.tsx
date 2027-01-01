import { AboutSection } from "@/components/about";
import { HeroSection } from "@/components/hero";
import { SponsorsSection } from "@/components/sponsors-section";
import { SupportUs } from "@/components/support-us";
import { UpcomingEvents } from "@/components/upcoming-events";
import { client } from "@/lib/orpc.server";

export default async function Home() {
  const [settings, sponsors] = await Promise.all([
    client.settingsRouter.getGeneralSettings(),
    client.settingsRouter.getSponsors(),
  ]);

  return (
    <div>
      <div className="bg-[linear-gradient(100.29deg,rgba(137,255,150,0.06)_0.21%,rgba(139,189,255,0.06)_45.91%,rgba(173,148,255,0.06)_87.43%)]">
        <HeroSection links={settings} />
      </div>
      <AboutSection />
      <UpcomingEvents />
      <SupportUs patreonUrl={settings.patreon} />
      <SponsorsSection sponsors={sponsors} discordUrl={settings.discord} />
    </div>
  );
}
