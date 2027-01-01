"use client";

import { Field, Form, reset, useForm } from "@formisch/react";
import type { SyntheticEvent } from "react";
import { Input } from "@/components/ui/input";
import { client } from "@/lib/orpc";
import { socialLinksSchema, type SocialLinks } from "@/lib/social-links";
import { SettingsSection } from "../../_components/SettingsSection";
import { toast } from "@/components/ui/toast";

const fields = [
  { name: "discord", label: "Discord" },
  { name: "instagram", label: "Instagram" },
  { name: "youtube", label: "YouTube" },
  { name: "linkedin", label: "LinkedIn" },
  { name: "patreon", label: "Patreon" },
] as const;

export function SocialLinksForm({ initialLinks }: { initialLinks: SocialLinks }) {
  const form = useForm({ schema: socialLinksSchema, initialInput: initialLinks });

  function handleReset(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.isSubmitting) reset(form);
  }

  async function handleSubmit(values: SocialLinks) {
    const updated = await client.settingsRouter.updateSocialLinks(values);
    reset(form, { initialInput: updated });
    toast.add({
      title: "Kaydedildi",
      description: "Linkler başarıyla kaydedildi",
      type: "success",
    });
  }

  return (
    <Form of={form} id="settings-form" onSubmit={handleSubmit} onReset={handleReset}>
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
        {form.errors && (
          <p role="alert" className="text-destructive">
            Bağlantılar kaydedilemedi. Lütfen tekrar deneyin.
          </p>
        )}
      </SettingsSection>
    </Form>
  );
}
