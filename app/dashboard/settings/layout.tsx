"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { useLayoutEffect } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useBreadcrumb } from "@/hooks/use-breadcrumb";

const tabs = [
  { segment: "general", label: "Genel" },
  { segment: "sponsors", label: "Sponsorlar" },
];

export default function SettingsLayout({ children }: LayoutProps<"/dashboard/settings">) {
  const segment = useSelectedLayoutSegment();
  const activeTab = tabs.find((tab) => tab.segment === segment);
  const setBreadcrumb = useBreadcrumb((state) => state.setBreadcrumb);

  useLayoutEffect(() => {
    if (!activeTab) return;

    setBreadcrumb([{ label: "Ayarlar" }, { label: activeTab.label }]);

    return () => setBreadcrumb([]);
  }, [activeTab, setBreadcrumb]);

  return (
    <div className="@container mx-auto w-full max-w-6xl px-4 py-6 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight">Site ayarları</h1>
        </div>
        <div className="flex gap-2">
          <Button type="reset" form="settings-form" variant="outline" className="rounded-lg">
            Sıfırla
          </Button>
          <Button type="submit" form="settings-form" className="rounded-lg">
            Değişiklikleri kaydet
          </Button>
        </div>
      </header>

      <Tabs value={segment} className="mt-5 gap-3">
        <div className="overflow-x-auto border-b">
          <TabsList variant="line" aria-label="Ayarlar">
            {tabs.map((tab) => (
              <TabsTrigger
                key={tab.segment}
                value={tab.segment}
                nativeButton={false}
                render={
                  <Link
                    href={`/dashboard/settings/${tab.segment}`}
                    aria-current={tab === activeTab ? "page" : undefined}
                  />
                }
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <TabsContent value={segment}>{children}</TabsContent>
      </Tabs>
    </div>
  );
}
