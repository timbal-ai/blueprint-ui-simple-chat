import { IntervalCounts } from "@/house/usage/interval-counts";

export default function Sample() {
  return (
    <IntervalCounts
      label="Checkout duration"
      unit="s"
      widths={[10, 5, 20]}
      className="mx-auto max-w-2xl"
      values={[
        7, 12, 14, 16, 20, 21, 23, 24, 24, 25, 27, 28, 28, 29, 30, 31, 32, 32, 32, 34, 35, 38, 41, 42, 46, 47, 48, 52, 54, 57, 62, 67, 83, 94,
      ]}
    />
  );
}
