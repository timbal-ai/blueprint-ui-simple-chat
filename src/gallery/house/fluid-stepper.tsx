import { useState } from "react";
import { FluidStepper } from "@/house/controls/fluid-stepper";

export default function FluidStepperSample() {
  const [value, setValue] = useState(3);
  return (
    <div data-field-demo="fluid-stepper" className="mx-auto w-full max-w-md space-y-3 text-body text-ink text-center">
      <p className="font-medium">Pallets · 8 available</p>
      <FluidStepper label="Pallets" value={value} min={1} max={8} onChange={setValue} />
    </div>
  );
}
