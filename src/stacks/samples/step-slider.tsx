import { useState } from "react";

import { StepSlider, type StepSliderLevel } from "@/stacks/ui/step-slider";

const LEVELS: StepSliderLevel[] = [
  { value: "quick", label: "Quick" },
  { value: "light", label: "Light" },
  { value: "standard", label: "Standard" },
  { value: "deep", label: "Deep" },
  { value: "exhaustive", label: "Exhaustive" },
];

export default function StepSliderSample() {
  const [depth, setDepth] = useState("standard");
  return (
    <div className="w-full max-w-sm">
      <StepSlider
        label="Research depth"
        help="Deeper research reads more sources and takes longer to answer."
        levels={LEVELS}
        value={depth}
        onValueChange={(value) => setDepth(value)}
        startLabel="Faster"
        endLabel="More thorough"
        recommended="standard"
      />
    </div>
  );
}
