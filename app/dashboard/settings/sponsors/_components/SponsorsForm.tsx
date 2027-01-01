"use client";

import { Form, insert, move, remove, replace, reset, useField, useForm } from "@formisch/react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useState, type SyntheticEvent } from "react";
import type { InferOutput } from "valibot";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/ui/drawer";
import { toast } from "@/components/ui/toast";
import { client } from "@/lib/orpc";
import { sponsorsSchema, type Sponsor } from "@/lib/sponsors";
import { SettingsSection } from "../../_components/SettingsSection";
import { SponsorEditor } from "./SponsorEditor";

export function SponsorsForm({ initialSponsors }: { initialSponsors: Sponsor[] }) {
  const form = useForm({ schema: sponsorsSchema, initialInput: { sponsors: initialSponsors } });
  const { input: sponsors = [], path } = useField(form, { path: ["sponsors"] });
  const [open, setOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number>();

  function handleReset(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.isSubmitting) reset(form);
  }

  async function handleSubmit(values: InferOutput<typeof sponsorsSchema>) {
    const updated = await client.settingsRouter.updateSponsors(values);
    reset(form, { initialInput: updated });
    toast.add({ title: "Sponsorlar kaydedildi.", type: "success" });
  }

  function handleRemove(index: number) {
    const { id } = sponsors[index];
    if (id) insert(form, { path: ["removedIds"], initialInput: id });
    remove(form, { path, at: index });
  }

  function handleApply(sponsor: Sponsor) {
    if (editingIndex === undefined) {
      insert(form, { path, initialInput: sponsor });
    } else {
      replace(form, { path, at: editingIndex, initialInput: sponsor });
    }
    setOpen(false);
  }

  return (
    <Drawer swipeDirection="right" open={open} onOpenChange={setOpen}>
      <Form of={form} id="settings-form" onSubmit={handleSubmit} onReset={handleReset}>
        <SettingsSection
          title="Etkinlik sponsorları"
          description="Sponsorlar ana sayfada bu sırayla görünür. Yayınlamak için değişiklikleri kaydedin."
        >
          <fieldset disabled={form.isSubmitting} className="grid min-w-0 gap-4">
            {sponsors.length ? (
              <ul className="min-w-0 divide-y rounded-xl border">
                {sponsors.map((sponsor, index) => (
                  <li key={sponsor.id ?? index} className="flex items-center gap-1 p-2 sm:p-3">
                    <DrawerTrigger
                      onClick={() => setEditingIndex(index)}
                      aria-label={`${sponsor.name} sponsorunu düzenle`}
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg p-1 text-left hover:bg-muted"
                    >
                      {sponsor.logo && (
                        <Image
                          src={sponsor.logo}
                          alt=""
                          width={40}
                          height={40}
                          unoptimized
                          className="size-10 shrink-0 rounded-lg object-contain"
                        />
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{sponsor.name}</span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {sponsor.website}
                        </span>
                      </span>
                      <Pencil className="size-4 shrink-0 text-muted-foreground" />
                    </DrawerTrigger>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Yukarı taşı"
                      disabled={index === 0}
                      onClick={() => move(form, { path, from: index, to: index - 1 })}
                    >
                      <ArrowUp />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Aşağı taşı"
                      disabled={index === sponsors.length - 1}
                      onClick={() => move(form, { path, from: index, to: index + 1 })}
                    >
                      <ArrowDown />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Sponsoru kaldır"
                      className="text-destructive"
                      onClick={() => handleRemove(index)}
                    >
                      <Trash2 />
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">
                Liste boşken ana sayfada sponsorluk daveti ve Discord bağlantısı görünür.
              </p>
            )}
            <DrawerTrigger
              render={<Button type="button" variant="outline" className="rounded-lg" />}
              onClick={() => setEditingIndex(undefined)}
            >
              <Plus />
              Sponsor ekle
            </DrawerTrigger>
          </fieldset>
          {form.errors && (
            <p role="alert" className="text-destructive">
              Sponsorlar kaydedilemedi. Lütfen tekrar deneyin.
            </p>
          )}
        </SettingsSection>
      </Form>
      <DrawerContent className="w-[min(28rem,calc(100vw-1rem))]!">
        <SponsorEditor
          key={editingIndex ?? "new"}
          sponsor={editingIndex === undefined ? undefined : sponsors[editingIndex]}
          onApply={handleApply}
        />
      </DrawerContent>
    </Drawer>
  );
}
