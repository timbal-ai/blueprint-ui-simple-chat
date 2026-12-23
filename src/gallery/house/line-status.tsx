import { LineStatus } from "@/house/charts/line-status";
import { num } from "@/house/format";

export default function LineStatusSample() {
  return (
    <div className="grid w-full gap-6">
      <LineStatus title="Bottling line" note="Cítrica · bottles per minute" format={num} stations={[
        { label: "Fill", rate: 136, target: 130, buffer: 22 },
        { label: "Cap", rate: 128, target: 130, buffer: 68 },
        { label: "Label", rate: 87, target: 130, buffer: 8 },
        { label: "Pack", rate: 94, target: 130 },
      ]} />
      <LineStatus title="Order dispatch" note="West hall · orders per hour" format={num} stations={[
        { label: "Pick", rate: 86, target: 90, buffer: 32 },
        { label: "Weigh", rate: 0, target: 90, buffer: 4, failure: "Scale offline" },
        { label: "Load", rate: 41, target: 90 },
      ]} />
    </div>
  );
}
