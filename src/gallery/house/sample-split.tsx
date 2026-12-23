import { SampleSplit } from "@/house/usage/sample-split";

import { useState } from "react";
export default function Sample() {
  const [value, set] = useState([34, 33, 33]);
  return (
    <SampleSplit
      label="Delivery trial · ship_flow_04"
      initialSize={12500}
      groups={["Baseline", "Express", "Pickup"]}
      descriptions={["Standard delivery", "Next-day service", "Collect nearby"]}
      initialShares={[45, 35, 20]}
      value={value}
      onSave={set}
    />
  );
}
