import { useState } from "react";
import { LabelPicker } from "@/house/controls/label-picker";
import { palette } from "./choice-palette";
export default function LabelPickerSample() {
  const [value, set] = useState(["stock", "rush"]);
  const [options, update] = useState([
    { id: "stock", label: "Stock check", color: palette[1].value },
    { id: "rush", label: "Rush order", color: palette[2].value },
    { id: "proof", label: "Proof ready", color: palette[3].value },
    { id: "ship", label: "Local delivery", color: palette[4].value },
    { id: "quote", label: "Quote sent", color: palette[5].value },
  ]);
  return (
    <div className="mx-auto w-full max-w-sm">
      <LabelPicker label="Order labels" options={options} colors={palette} value={value} onChange={set}
      onCreate={(label, color) => {
        const id = crypto.randomUUID();
        update([...options, { id, label, color }]);
        return id;
      }} />
    </div>
  );
}
