import { useState } from "react";
import { ValueStepper } from "@/house/controls/value-stepper";
import { minorCurrency } from "@/house/format";
export default function ValueStepperSample() {
  const [value, set] = useState(4);
  return (
    <div className="mx-auto w-full max-w-md">
      <ValueStepper label="Studio seats" value={value} onChange={set} min={1} max={12}
      detail={seats => minorCurrency().format(seats * 2400) + " / month"} />
    </div>
  );
}
