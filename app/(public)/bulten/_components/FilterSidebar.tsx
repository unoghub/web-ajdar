import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";

export function FilterSidebar() {
  return (
    <div className="rounded-lg bg-[#F6F6F8] p-5 space-y-6">
      <h3 className="font-bold text-3xl">Bülten Arşivi</h3>

      <Input placeholder="Bültende ara..." />

      <div>
        <label className="text-unog-blue font-bold">Kategoriler</label>

        <div className="flex flex-row gap-1 items-center">
          <Checkbox checked />
          <label className="font-semibold text-unog-blue text-sm">Tümü</label>
        </div>
      </div>
    </div>
  );
}
