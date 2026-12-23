import { useState } from "react";
import { UnitInput } from "@/house/controls/unit-input";

export default function UnitInputSample() {
  const [value, setValue] = useState<number | null>(1250);
  const [unit, setUnit] = useState("kg");
  return (
    <div data-field-demo="unit-input" className="mx-auto w-full max-w-md space-y-3 text-body text-ink">
      <p className="font-medium">Parcel weight</p>
      <UnitInput label="Parcel weight" value={value} unit={unit} onUnitChange={setUnit} onChange={setValue}
        units={[{ label: "kg", factor: 1000 }, { label: "g", factor: 1 }, { label: "lb", factor: 453.59237 }]} />
    </div>
  );
}
