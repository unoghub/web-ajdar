import type { ReactNode } from "react";

interface SettingsContentProps {
  title: string;
  description: string;
  children: ReactNode;
}

export function SettingsSection({ title, description, children }: SettingsContentProps) {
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

export function SettingsRow({ title, description, children }: SettingsContentProps) {
  return (
    <label className="flex flex-wrap items-center justify-between gap-2">
      <span>
        <span className="block font-medium">{title}</span>
        <span className="text-muted-foreground">{description}</span>
      </span>
      {children}
    </label>
  );
}
