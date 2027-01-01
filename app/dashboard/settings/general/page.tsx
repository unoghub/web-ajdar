import { client } from "@/lib/orpc.server";
import { GeneralSettingsForm } from "./_components/GeneralSettingsForm";

export default async function GeneralSettingsPage() {
  const settings = await client.settingsRouter.getGeneralSettings();

  return <GeneralSettingsForm initialSettings={settings} />;
}
