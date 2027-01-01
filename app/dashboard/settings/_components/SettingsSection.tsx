import type { ReactNode } from "react";

interface SettingsSectionProps {
  title: string;
  description: string;
  children: ReactNode;
}

export function SettingsSection({ title, description, children }: SettingsSectionProps) {
  return (
    <section className="grid gap-4 border-b py-6 text-sm last:border-b-0 @2xl:grid-cols-3 @2xl:gap-8">
      <div className="space-y-1">
        <h2 className="font-medium">{title}</h2>
        <p className="text-muted-foreground">{description}</p>
      </div>
      <div className="min-w-0 space-y-5 @2xl:col-span-2">{children}</div>
    </section>
  );
}
