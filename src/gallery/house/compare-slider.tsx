import { CompareSlider } from "@/house/record/compare-slider";
import { Tote } from "./product-selection";

export default function CompareSample() {
  return <CompareSlider label="Canvas dye proof · Stone / Ocean" className="aspect-5/4 max-w-lg"
    before={<Tote color="Stone" />} after={<Tote color="Ocean" />} />;
}
