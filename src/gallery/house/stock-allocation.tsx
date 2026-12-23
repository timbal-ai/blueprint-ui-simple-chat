import { useState } from "react";
import { Select } from "@/house/controls/select";
import { toast } from "@/house/controls/toast";
import { addDays, num, today } from "@/house/format";
import { StockAllocation } from "@/house/stock/stock-allocation";

export default function StockAllocationSample() {
  const [mode, setMode] = useState("transfer");
  const confirm = (split: Record<string, number>) => {
    toast.success(Object.entries(split).map(([id, n]) => `${id}: ${num(n)}`).join(" · "));
  };
  return <div className="mx-auto grid w-full min-w-0 max-w-xl gap-3">
    <Select aria-label="Allocation" value={mode} onValueChange={setMode} options={[
      { value: "transfer", label: "Store transfer" }, { value: "orders", label: "Backorders" }, { value: "lots", label: "Expiry rotation" },
    ]} />
    {mode === "transfer" ? <StockAllocation key={mode} mode="transfer" label="Pier depot · Travel mugs" units={48}
      rows={[{ id: "East", label: "East station" }, { id: "North", label: "North arcade" }]} onConfirm={confirm} /> :
      <StockAllocation key={mode} mode={mode === "lots" ? "lots" : "orders"} label={mode === "lots" ? "Oat milk · 1 L" : "Field flask · 750 ml"}
        units={30} rows={[12, 24, 9].map((units, i) => {
          const id = `${mode === "lots" ? "LT" : "PO"}-${431 + i}`;
          return { id, label: id, units, date: addDays(today(), (mode === "lots" ? 2 : -9) + i * 3) };
        })} onConfirm={confirm} />}
  </div>;
}
