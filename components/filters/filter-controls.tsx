"use client";

import { useId, type ComponentType } from "react";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import type { FilterDescriptor } from "@/lib/filters";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

export type FilterControlValue = string | string[] | undefined;
export type FilterControlProps = {
  definition: FilterDescriptor;
  value: FilterControlValue;
  onChange: (value: FilterControlValue) => void;
};

function TextControl({ definition, value, onChange }: FilterControlProps) {
  const id = useId();

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="font-semibold text-unog-blue">
        {definition.label}
      </label>
      <Input
        id={id}
        type="search"
        placeholder={definition.placeholder}
        value={typeof value === "string" ? value : ""}
        onChange={(event) => onChange(event.target.value)}
      />
      {definition.description && (
        <p className="text-sm text-muted-foreground">{definition.description}</p>
      )}
    </div>
  );
}

function CountBadge({ count, selected }: { count: number; selected: boolean }) {
  return (
    <Badge
      variant="secondary"
      className={cn(
        "ml-auto min-w-7 px-1.5 tabular-nums",
        selected ? "bg-unog-blue/10 text-unog-blue" : "bg-muted text-muted-foreground",
      )}
    >
      {count}
    </Badge>
  );
}

function MultiSelectControl({ definition, value, onChange }: FilterControlProps) {
  const selected = Array.isArray(value) ? value : [];
  const options = definition.options ?? [];
  const total = options.every((option) => option.count !== undefined)
    ? options.reduce((sum, option) => sum + (option.count ?? 0), 0)
    : undefined;

  return (
    <fieldset className="min-w-0 space-y-1.5">
      <legend className="mb-3 font-semibold text-unog-blue">{definition.label}</legend>
      {definition.description && (
        <p className="text-sm text-muted-foreground">{definition.description}</p>
      )}
      <label
        className={cn(
          "flex cursor-pointer items-center gap-2 text-sm font-medium",
          selected.length === 0 && "text-unog-blue",
        )}
      >
        <Checkbox checked={selected.length === 0} onCheckedChange={() => onChange(undefined)} />
        Tümü
        {total !== undefined && <CountBadge count={total} selected={selected.length === 0} />}
      </label>
      {definition.options?.map((option) => (
        <label
          key={option.value}
          className={cn(
            "flex cursor-pointer items-center gap-2 text-sm font-medium",
            selected.includes(option.value) && "text-unog-blue",
          )}
        >
          <Checkbox
            checked={selected.includes(option.value)}
            onCheckedChange={(checked) => {
              const next = checked
                ? [...selected, option.value]
                : selected.filter((item) => item !== option.value);
              onChange(next.length ? next : undefined);
            }}
          />
          <span className="min-w-0">{option.label}</span>
          {option.count !== undefined && (
            <CountBadge count={option.count} selected={selected.includes(option.value)} />
          )}
        </label>
      ))}
    </fieldset>
  );
}

function SingleSelectControl({ definition, value, onChange }: FilterControlProps) {
  const id = useId();
  definition.options?.push({ label: "Tümü", value: "" });

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block font-semibold text-unog-blue">
        {definition.label}
      </label>
      <Select
        id={id}
        value={typeof value === "string" ? value : ""}
        onValueChange={(event) => onChange(event || undefined)}
        items={definition.options}
      >
        <SelectTrigger className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {definition.options?.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {definition.description && (
        <p className="text-sm text-muted-foreground">{definition.description}</p>
      )}
    </div>
  );
}

const defaultRenderers: Record<string, ComponentType<FilterControlProps>> = {
  text: TextControl,
  "multi-select": MultiSelectControl,
  "single-select": SingleSelectControl,
};

export function FilterControls({
  definitions,
  values,
  onChange,
  renderers = {},
}: {
  definitions: FilterDescriptor[];
  values: Record<string, FilterControlValue>;
  onChange: (key: string, value: FilterControlValue) => void;
  renderers?: Record<string, ComponentType<FilterControlProps>>;
}) {
  return definitions.map((definition) => {
    const Control = renderers[definition.type] ?? defaultRenderers[definition.type];

    if (!Control) throw new Error(`Unsupported filter control: ${definition.type}`);

    return (
      <Control
        key={definition.key}
        definition={definition}
        value={values[definition.key]}
        onChange={(value) => onChange(definition.key, value)}
      />
    );
  });
}
