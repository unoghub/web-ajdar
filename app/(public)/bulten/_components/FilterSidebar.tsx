"use client";

import { FilterControls, type FilterControlValue } from "@/components/filters/filter-controls";
import { Button } from "@/components/ui/button";
import type { FilterDescriptor } from "@/lib/filters";

export function FilterSidebar({
  definitions,
  values,
  onChange,
  onReset,
  hasFilters,
}: {
  definitions: FilterDescriptor[];
  values: Record<string, FilterControlValue>;
  onChange: (key: string, value: FilterControlValue) => void;
  onReset: () => void;
  hasFilters: boolean;
}) {
  return (
    <aside aria-label="Bülten filtreleri" className="h-fit space-y-6 rounded-xl bg-[#F6F6F8] p-5">
      <h1 className="text-2xl font-bold">Bülten Arşivi</h1>

      <FilterControls definitions={definitions} values={values} onChange={onChange} />

      {hasFilters && (
        <Button type="button" variant="outline" className="w-full" onClick={onReset}>
          Filtreleri temizle
        </Button>
      )}
    </aside>
  );
}
