import { Field, Form, useForm } from "@formisch/react";
import { Button } from "@/components/ui/button";
import {
  DrawerClose,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { sponsorSchema, type Sponsor } from "@/lib/sponsors";

const fields = [
  { name: "name", label: "Sponsor adı", maxLength: 120 },
  { name: "website", label: "Web sitesi", maxLength: 2048 },
  { name: "logo", label: "Logo adresi", maxLength: 2048 },
  { name: "description", label: "Açıklama", maxLength: 1000 },
] as const;

interface SponsorEditorProps {
  sponsor?: Partial<Sponsor>;
  onApply: (sponsor: Sponsor) => void;
}

export function SponsorEditor({ sponsor, onApply }: SponsorEditorProps) {
  const form = useForm({ schema: sponsorSchema, initialInput: sponsor });

  return (
    <Form of={form} onSubmit={onApply} className="flex min-h-0 flex-1 flex-col">
      <DrawerHeader className="border-b p-5">
        <DrawerTitle className="text-xl font-semibold">
          {sponsor ? "Sponsoru düzenle" : "Sponsor ekle"}
        </DrawerTitle>
        <DrawerDescription>Logo için doğrudan görsel bağlantısı kullanın.</DrawerDescription>
      </DrawerHeader>
      <div className="grid content-start gap-5 overflow-y-auto p-5">
        {fields.map(({ name, label, maxLength }) => (
          <Field key={name} of={form} path={[name]}>
            {({ props, input, errors }) => {
              const fieldId = `sponsor-${name}`;
              const field = {
                ...props,
                id: fieldId,
                value: input ?? "",
                maxLength,
                required: true,
                "aria-invalid": !!errors,
                "aria-describedby": errors ? `${fieldId}-error` : undefined,
              };

              return (
                <div className="grid gap-1.5">
                  <label htmlFor={field.id} className="text-xs font-medium">
                    {label}
                  </label>
                  {name === "description" ? (
                    <Textarea
                      {...field}
                      className="min-h-28 rounded-lg border-border bg-background"
                    />
                  ) : (
                    <Input
                      {...field}
                      type={name === "name" ? "text" : "url"}
                      placeholder={name === "name" ? undefined : "https://"}
                      className="rounded-lg"
                    />
                  )}
                  {errors && (
                    <p id={`${field.id}-error`} role="alert" className="text-destructive">
                      {errors[0]}
                    </p>
                  )}
                </div>
              );
            }}
          </Field>
        ))}
      </div>
      <DrawerFooter className="flex-row justify-end border-t p-5">
        <DrawerClose render={<Button type="button" variant="outline" className="rounded-lg" />}>
          Vazgeç
        </DrawerClose>
        <Button type="submit" className="rounded-lg">
          {sponsor ? "Uygula" : "Listeye ekle"}
        </Button>
      </DrawerFooter>
    </Form>
  );
}
