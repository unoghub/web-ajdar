import { client } from "@/lib/orpc.server";
import { SponsorsForm } from "./_components/SponsorsForm";

export default async function SponsorsSettings() {
  return <SponsorsForm initialSponsors={await client.settingsRouter.getSponsors()} />;
}
