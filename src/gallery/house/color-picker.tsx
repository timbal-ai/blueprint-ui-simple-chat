import { useState } from "react";
import { ColorPicker } from "@/house/controls/color-picker";
import { palette } from "./choice-palette";
export default function ColorPickerSample() {
  const [value, set] = useState(palette[1].value);
  const [opacity, change] = useState(90);
  return (
    <div className="mx-auto w-full max-w-sm">
      <ColorPicker label="Report accent" value={value} onChange={set} opacity={opacity} onOpacityChange={change}
      saved={palette} />
    </div>
  );
}
