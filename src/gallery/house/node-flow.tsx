import { NodeFlow } from "@/house/charts/node-flow";
import { num } from "@/house/format";

export default function NodeFlowSample() {
  return (
    <div className="grid w-full gap-6">
      <NodeFlow title="Power balance" note="Alba Works · now" hub="Workshop" format={n => `${num(n, 1)} kW`} nodes={[
        { label: "Solar roof", amount: 8.4 },
        { label: "Battery", amount: 1.2 },
        { label: "Cutters", amount: -5.6 },
        { label: "Grid", amount: -4 },
      ]} />
      <NodeFlow title="Pallet transfers" note="North dock · last hour" hub="Depot" format={num} nodes={[
        { label: "Mills", amount: 42 },
        { label: "Market", amount: -16 },
        { label: "Port", amount: -7 },
        { label: "Returns", amount: 0 },
      ]} />
    </div>
  );
}
