"use client";

import { Field, Form, reset, setInput, useField, useForm } from "@formisch/react";
import type { SyntheticEvent } from "react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toast";
import { client } from "@/lib/orpc";
import { generalSettingsSchema, type GeneralSettings } from "@/lib/general-settings";
import { SettingsSection } from "../../_components/SettingsSection";

const fields = [
  { name: "discord", label: "Discord" },
  { name: "instagram", label: "Instagram" },
  { name: "youtube", label: "YouTube" },
  { name: "linkedin", label: "LinkedIn" },
  { name: "patreon", label: "Patreon" },
] as const;

export function GeneralSettingsForm({ initialSettings }: { initialSettings: GeneralSettings }) {
  const form = useForm({ schema: generalSettingsSchema, initialInput: initialSettings });
  const recruitment = useField(form, { path: ["volunteerRecruitment"] });

  function handleReset(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.isSubmitting) reset(form);
  }

  async function handleSubmit(values: GeneralSettings) {
    const updated = await client.settingsRouter.updateGeneralSettings(values);
    reset(form, { initialInput: updated });
    toast.add({
      title: "Kaydedildi",
      description: "Genel ayarlar kaydedildi",
      type: "success",
    });
  }

  return (
    <Form
      of={form}
      id="settings-form"
      aria-busy={form.isSubmitting}
      onSubmit={handleSubmit}
      onReset={handleReset}
    >
      <SettingsSection
        title="Sosyal medya"
        description="Sitede gösterilen sosyal medya bağlantıları."
      >
        <fieldset disabled={form.isSubmitting} className="grid gap-4">
          {fields.map(({ name, label }) => (
            <Field key={name} of={form} path={[name]}>
              {({ props, input, errors }) => (
                <div className="grid gap-1.5 @lg:grid-cols-[6rem_1fr] @lg:gap-4">
                  <label htmlFor={name} className="font-medium @lg:pt-2">
                    {label}
                  </label>
                  <div className="min-w-0 space-y-1.5">
                    <Input
                      {...props}
                      id={name}
                      type="url"
                      value={input ?? ""}
                      aria-invalid={!!errors}
                      aria-describedby={errors ? `${name}-error` : undefined}
                      className="rounded-lg"
                      maxLength={2048}
                      required
                    />
                    {errors && (
                      <p id={`${name}-error`} role="alert" className="text-destructive">
                        {errors[0]}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </Field>
          ))}
        </fieldset>
      </SettingsSection>
      <SettingsSection
        title="Gönüllü alımı"
        description="Site başlığındaki “Gönüllü ol” düğmesinin ayarları."
      >
        <fieldset disabled={form.isSubmitting} className="grid gap-4">
          <div className="grid grid-cols-[6rem_1fr] items-center gap-x-4 gap-y-1.5">
            <label htmlFor="vf-enabled" className="font-medium">
              Gönüllü Alımı
            </label>
            <Switch
              id="vf-enabled"
              checked={recruitment.input ?? false}
              onCheckedChange={(checked) =>
                setInput(form, { path: recruitment.path, input: checked })
              }
              aria-invalid={!!recruitment.errors}
              aria-describedby={recruitment.errors ? "vf-enabled-error" : undefined}
            />
            {recruitment.errors && (
              <p id="vf-enabled-error" role="alert" className="col-start-2 text-destructive">
                {recruitment.errors[0]}
              </p>
            )}
          </div>
          <Field of={form} path={["volunteerForm"]}>
            {({ props, input, errors }) => (
              <div className="grid gap-1.5 @lg:grid-cols-[6rem_1fr] @lg:gap-4">
                <label htmlFor="vf-url" className="font-medium @lg:pt-2">
                  Form Bağlantısı
                </label>
                <div className="min-w-0 space-y-1.5">
                  <Input
                    {...props}
                    id="vf-url"
                    disabled={!recruitment.input}
                    type="url"
                    value={input ?? ""}
                    aria-invalid={!!errors}
                    aria-describedby={errors ? "vf-url-error" : undefined}
                    className="rounded-lg"
                    maxLength={2048}
                  />
                  {errors && (
                    <p id={"vf-url-error"} role="alert" className="text-destructive">
                      {errors[0]}
                    </p>
                  )}
                </div>
              </div>
            )}
          </Field>
        </fieldset>
      </SettingsSection>
      {form.errors && (
        <p role="alert" className="text-destructive">
          Genel ayarlar kaydedilemedi. Lütfen tekrar deneyin.
        </p>
      )}
    </Form>
  );
}
