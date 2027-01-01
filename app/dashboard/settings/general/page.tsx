import { client } from "@/lib/orpc.server";
import { SocialLinksForm } from "./_components/SocialLinksForm";

export default async function GeneralSettings() {
  return <SocialLinksForm initialLinks={await client.settingsRouter.getSocialLinks()} />;
}
