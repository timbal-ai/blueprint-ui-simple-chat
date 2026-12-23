import { useState } from "react";
import { SegmentedControl } from "@/house/controls/segmented-control";

import { toast } from "@/house/controls/toast";
import { addDays, num, today } from "@/house/format";
import { StockAllocation } from "@/house/stock/stock-allocation";

export default function StockAllocationSample() {
  const [mode, setMode] = useState("transfer");
  const confirm = (split: Record<string, number>) => {
    toast.success(
      Object.entries(split)
        .map(([id, n]) => `${id}: ${num(n)}`)
        .join(" · "),
    );
  };
  return (
    <div className="mx-auto grid w-full min-w-0 max-w-none gap-3">
      <SegmentedControl
        size="sm"
        className="justify-self-start"
        aria-label="Allocation"
        value={mode}
        onValueChange={setMode}
        options={[
          { value: "transfer", label: "Transfer" },
          { value: "orders", label: "Backorders" },
          { value: "lots", label: "Lots" },
        ]}
      />
      {mode === "transfer" ? (
        <StockAllocation
          key={mode}
          mode="transfer"
          label="Transfer · W-83"
          subtitle="Travel mugs · MG-42 · Sea green"
          source="Pier depot · Salem"
          className="max-w-none"
          units={48}
          rows={[
            { id: "East", label: "East station", location: "Albany", stock: 8, weekly: 13 },
            { id: "North", label: "North arcade", location: "Portland", stock: 11, weekly: 7 },
          ]}
          onConfirm={confirm}
        />
      ) : mode === "lots" ? (
        <StockAllocation
          key={mode}
          mode="lots"
          className="max-w-none"
          label="Milk rotation · PK-837"
          subtitle="Oat milk · 1 L · Chilled"
          units={8}
          rows={[4, 7, 10].map((units, i) => ({
            id: String(i),
            label: `OM-${740 + i}`,
            location: `Chiller 4 · Shelf ${i + 1}`,
            date: addDays(today(), 3 + i * 6),
            units,
          }))}
          onConfirm={confirm}
        />
      ) : (
        <StockAllocation
          key={mode}
          mode="orders"
          className="max-w-none"
          label="Waiting orders"
          subtitle="Field flask · 750 ml · Graphite"
          receipt="PO-431 · Pier depot · 09:25"
          units={7}
          rows={[2, 4, 5].map((units, i) => ({
            units,
            id: `P${811 + i}`,
            label: ["P811 · Ari Cruz", "P812 · Kim Penn", "P813 · Juno Goods"][i],
            date: addDays(today(), -11 + i * 2),
            due: addDays(today(), 2 + i * 3),
          }))}
          onConfirm={confirm}
        />
      )}
    </div>
  );
}
