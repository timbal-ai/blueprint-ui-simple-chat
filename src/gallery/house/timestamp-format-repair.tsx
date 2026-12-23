import { useState } from "react";
import { RulePreview } from "@/house/reliability/rule-preview";
import { toast } from "@/house/controls/toast";
const stamps = ["05/02/2026", "15/02/2026", "19/02/2026", "08/02/2026", "29/02/2026", "23/02/2026"].map((raw, i) => ({
  id: String(i + 2),
  raw,
}));
export default function Repair() {
  const [count, set] = useState<number>();
  return (
    <RulePreview
      label="Normalize ship dates"
      kind="dates"
      initialOrder="mdy"
      note="shipped_at · dispatch_feb.csv · Vale Shipping"
      rows={stamps}
      imported={count}
      onReset={() => set(undefined)}
      onImport={(valid) => {
        set(valid.length);
        toast.success("Converted dates imported");
      }}
    />
  );
}
