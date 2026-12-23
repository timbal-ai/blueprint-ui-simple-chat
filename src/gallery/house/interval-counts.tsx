import { IntervalCounts } from "@/house/usage/interval-counts";

export default function Sample() {
  return (
    <IntervalCounts
      label="Minutes to first dispatch · December 8–14"
      unit="min"
      widths={[6, 12]}
      names={["Juniper Workshop", "Ink & Flax", "Maple Supply", "Oakwell Goods", "Slate & Sand", "Clover Works", "Foxglove Post"]}
      values={[3, 4.5, 6, 7, 9, 13, 17]}
    />
  );
}
