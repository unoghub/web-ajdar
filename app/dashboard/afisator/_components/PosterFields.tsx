import { useId } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaThumb,
  ColorPickerChannelInput,
  ColorPickerContent,
  ColorPickerPopover,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ColorPickerSwatch,
  ColorPickerTrigger,
} from "@/components/ui/color-picker";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel, FieldTitle } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectTrigger,
  SelectValue,
  SelectItem,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";

import type { Shadow } from "../_lib/model";

type FieldProps<T> = {
  label: string;
  value: T;
  onChange: (value: T) => void;
};

export function TextField({ label, value, onChange }: FieldProps<string>) {
  const id = useId();

  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input id={id} value={value} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

export function Color({ label, value, onChange }: FieldProps<string>) {
  const id = useId();

  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>

      <ColorPicker
        className="w-full max-w-64"
        aria-label={label}
        value={value}
        onValueChange={onChange}
        space="hsl"
        format="hex"
      >
        <ColorPickerPopover>
          <ColorPickerTrigger
            id={id}
            className="self-start"
            render={<Button size="lg" variant="ghost" />}
          >
            <ColorPickerSwatch className="size-6" />
            {value.toUpperCase()}
          </ColorPickerTrigger>

          <ColorPickerContent aria-label={label}>
            <ColorPickerArea>
              <ColorPickerAreaThumb aria-label="Doygunluk ve açıklık" />
            </ColorPickerArea>
            <ColorPickerSlider channel="hue">
              <ColorPickerSliderThumb aria-label="Renk tonu" />
            </ColorPickerSlider>

            <div className="grid grid-cols-3 gap-2">
              <ColorPickerChannelInput channel="hue" aria-label="Renk tonu" title="Renk tonu (°)" />
              <ColorPickerChannelInput
                channel="saturation"
                aria-label="Doygunluk"
                title="Doygunluk (%)"
              />
              <ColorPickerChannelInput
                channel="lightness"
                aria-label="Açıklık"
                title="Açıklık (%)"
              />
            </div>
          </ColorPickerContent>
        </ColorPickerPopover>
      </ColorPicker>
    </Field>
  );
}

export function Range({
  label,
  value,
  onChange,
  min = 0,
  max = 90,
  step = 1,
  unit = "%",
}: FieldProps<number> & { min?: number; max?: number; step?: number; unit?: string }) {
  const id = useId();

  return (
    <Field>
      <div className="flex items-center justify-between gap-2">
        <FieldTitle id={id}>{label}</FieldTitle>
        <Badge variant="secondary">
          {value}
          {unit}
        </Badge>
      </div>

      <Slider
        aria-labelledby={id}
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={(next) => onChange(Array.isArray(next) ? next[0] : next)}
      />
    </Field>
  );
}

export function Choice<T extends string>({
  label,
  value,
  onChange,
  items,
}: FieldProps<T> & { items: Record<T, string> }) {
  const id = useId();

  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>

      <Select
        value={value}
        items={items}
        onValueChange={(next) => {
          if (next !== null) onChange(next);
        }}
      >
        <SelectTrigger id={id}>
          <SelectValue />
        </SelectTrigger>

        <SelectContent>
          {(Object.keys(items) as T[]).map((key) => (
            <SelectItem key={key} value={key}>
              {items[key]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

export function ShadowControls({ value, onChange }: Omit<FieldProps<Shadow>, "label">) {
  return (
    <>
      <Choice
        label="Gölge"
        items={{ none: "Kapalı", soft: "Hafif", medium: "Orta", strong: "Güçlü" }}
        value={value.preset}
        onChange={(preset) => onChange({ ...value, preset })}
      />

      {value.preset !== "none" && (
        <div className="grid grid-cols-2 gap-3">
          <Color
            label="Gölge rengi"
            value={value.color}
            onChange={(color) => onChange({ ...value, color })}
          />
          <Choice
            label="Gölge yönü"
            items={{ down: "Aşağı", downright: "Sağ alt", center: "Merkez" }}
            value={value.direction}
            onChange={(direction) => onChange({ ...value, direction })}
          />
        </div>
      )}
    </>
  );
}
