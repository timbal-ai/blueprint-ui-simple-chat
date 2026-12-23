import { GoalRings } from "@/house/charts/goal-rings";
import { moneyShort } from "@/house/format";

export default function GoalRingsSample() {
  return (
    <div className="grid w-full gap-6">
      <GoalRings title="Sales targets" note="Cove Street · This week" goals={[
        { label: "Visits", value: 38, target: 45 }, { label: "Quotes", value: 18, target: 26 },
        { label: "New contracts", value: 5, target: 12 },
      ]} />
      <GoalRings title="Collected revenue" note="Linden Works · Quarter to date" goals={[
        { label: "West End", value: 128000, target: 120000, format: moneyShort },
        { label: "Park Lane", value: 105000, target: 130000, format: moneyShort },
        { label: "Riverside", value: 75000, target: 100000, format: moneyShort },
        { label: "Old Port", value: 65000, target: 110000, format: moneyShort },
        { label: "High Hill", value: 32000, target: 95000, format: moneyShort },
      ]} />
    </div>
  );
}
