import { useState } from "react";
import { FluidSlider } from "@/house/controls/fluid-slider";
import { num } from "@/house/format";
export default function FluidSliderSample() {
  const [value, set] = useState(36);
  return (
    <div className="mx-auto w-full max-w-lg">
      <FluidSlider label="Playback volume" value={value} onChange={set} formatValue={n => num(n) + "%"} />
    </div>
  );
}
