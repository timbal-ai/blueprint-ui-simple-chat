import { SampleSplit } from "@/house/usage/sample-split";

export default function Sample() {
  return (
    <SampleSplit
      label="Checkout experiment"
      initialSize={12500}
      groups={["Control", "Single page", "Guest pass"]}
      className="mx-auto max-w-2xl"
    />
  );
}
