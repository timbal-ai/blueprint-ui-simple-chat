import { useState } from "react";
import { TunePanel } from "@/house/controls/tune-panel";
import { num } from "@/house/format";
export default function TunePanelSample() {
  const [tone, setTone] = useState("neutral");
  const [light, setLight] = useState(0.5);
  const [contrast, setContrast] = useState(40);
  const [color, setColor] = useState(65);
  const [grain, setGrain] = useState(2);
  const percent = (n: number) => num(n) + "%";
  return (
    <div className="mx-auto w-full max-w-sm">
      <TunePanel label="Print adjustments" onReset={() => {
        setTone("neutral"); setLight(0); setContrast(50); setColor(50); setGrain(0);
      }} rows={[
        { id: "tone", label: "Paper", value: tone, onChange: setTone, options: [
          { value: "neutral", label: "Natural" }, { value: "warm", label: "Warm white" }, { value: "cool", label: "Cool white" },
        ] },
        { id: "light", label: "Exposure", value: light, onChange: setLight, min: -3, max: 3, step: 0.1,
          hint: "Adjust overall brightness", formatValue: n => num(n, 1) + " EV" },
        { id: "contrast", label: "Contrast", value: contrast, onChange: setContrast, min: 0, max: 100, formatValue: percent },
        { id: "color", label: "Saturation", value: color, onChange: setColor, min: 0, max: 100, formatValue: percent },
        { id: "grain", label: "Grain", value: grain, onChange: setGrain, min: 0, max: 5, step: 1, hint: "Add print texture" },
      ]} />
    </div>
  );
}
