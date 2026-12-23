import { useState } from "react";
import { ColorSwatch } from "@/house/controls/color-swatch";

export default function ColorSwatchSample() {
  const [value, set] = useState("sage");
  return (
    <div className="mx-auto w-full max-w-sm">
      <ColorSwatch label="Canvas finish" value={value} onChange={set} limit={5} size="lg"
      options={[
        { value: "ink", label: "Ink", background: "darkslategray" },
        { value: "sage", label: "Sage", background: "darkseagreen" },
        { value: "oat", label: "Oat", background: "wheat", disabled: true },
        { value: "rust", label: "Rust", background: "sienna" },
        { value: "stripe", label: "Pinstripe", background: "repeating-linear-gradient(45deg, steelblue 0 3px, ivory 3px 5px)" },
        { value: "rose", label: "Rose", background: "rosybrown" },
        { value: "blue", label: "Marine", background: "midnightblue" },
      ]} />
    </div>
  );
}
