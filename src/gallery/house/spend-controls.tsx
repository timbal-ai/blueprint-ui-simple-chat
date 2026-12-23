import { useState } from "react";

import { SpendControls } from "@/house/money/spend-controls";
export default function SpendControlsSample() {
  const [rule, set] = useState<{ limit: number; alertPercent: number | null }>({ limit: 100000, alertPercent: 80 });
  return <SpendControls className="mx-auto w-full max-w-xl" label="Usage budget" rule={rule} spent={63780} forecast={108459} onSave={set} />;
}
