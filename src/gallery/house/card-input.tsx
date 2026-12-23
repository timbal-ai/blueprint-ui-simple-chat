import { useState } from "react";
import { CardInput } from "@/house/controls/card-input";
import { SegmentedControl } from "@/house/controls/segmented-control";
export default function CardInputSample() {
  const [state, setState] = useState("ready");
  return (
    <div data-field-demo="card-input" className="mx-auto w-full max-w-md space-y-3 text-body text-ink">
      <p className="font-medium">Billing card</p>
      <CardInput loading={state === "loading"} brand="Visa" error={state === "error" ? "Provider unavailable. Try another card." : undefined}>
        <span className="text-ink-secondary">Provider element · Demo</span>
      </CardInput>
      <SegmentedControl aria-label="Provider state" value={state} onValueChange={setState} options={[
        { value: "ready", label: "Ready" }, { value: "loading", label: "Loading" }, { value: "error", label: "Error" },
      ]} />
    </div>
  );
}
