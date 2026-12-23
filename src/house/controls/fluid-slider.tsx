import { num } from "@/house/format";
import { Slider, type SliderProps } from "./slider";
import { sliderScale } from "./slider-model";

export interface FluidSliderProps extends Pick<SliderProps, "name" | "min" | "max" | "step" | "disabled" | "formatValue"> {
  label: string;
  value: number;
  onChange: (value: number) => void;
}

export function FluidSlider({ label, value, onChange, ...props }: FluidSliderProps) {
  const [point] = sliderScale([value], props.min ?? 0, props.max ?? 100, props.step ?? 1).points;
  return (
    <div className="w-full text-body">
      <div className="mb-2 flex justify-between gap-3 font-medium">
        {label}<span className="tabular-nums">{props.formatValue?.(point) ?? num(point, 12)}</span>
      </div>
      <Slider {...props} aria-label={label} size="lg" value={[point]} onValueChange={([next]) => onChange(next)} />
    </div>
  );
}
