import { CashRunwayScenario } from "@/house/money/cash-runway-scenario";
import { useState } from "react";
export default function CashRunwayScenarioSample() {
  const [plan, set] = useState({ burn: 2040000, cost: 0 });
  return (
    <CashRunwayScenario
      label="Studio runway"
      cash={18450000}
      burn={plan.burn}
      initialCost={plan.cost}
      preset={{ label: "Print technician", amount: 375000 }}
      onSave={set}
    />
  );
}
