import { Input } from "@/components/ui/input";
import { SettingsSection } from "../_components/SettingsSection";

const socialLinks = [
  { name: "discord", label: "Discord", url: "https://discord.gg/z2mQmqufWq" },
  { name: "instagram", label: "Instagram", url: "https://www.instagram.com/unoghub/" },
  { name: "youtube", label: "YouTube", url: "https://www.youtube.com/@unoghub" },
  { name: "linkedin", label: "LinkedIn", url: "https://tr.linkedin.com/company/unoghub" },
  { name: "patreon", label: "Patreon", url: "https://www.patreon.com/cw/unoghub" },
];

export default function GeneralSettings() {
  return (
    <form id="settings-form">
      <SettingsSection
        title="Sosyal medya"
        description="Sitede gösterilen sosyal medya bağlantıları."
      >
        <div className="grid gap-4">
          {socialLinks.map(({ name, label, url }) => (
            <label
              key={name}
              className="grid items-center gap-1.5 @lg:grid-cols-[6rem_1fr] @lg:gap-4"
            >
              <span className="font-medium">{label}</span>
              <Input name={name} type="url" defaultValue={url} className="rounded-lg" />
            </label>
          ))}
        </div>
      </SettingsSection>
    </form>
  );
}
