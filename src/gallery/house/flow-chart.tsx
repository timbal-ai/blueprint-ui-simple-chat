import { FlowChart } from "@/house/charts/flow-chart";

export default function Flows() {
  return <div className="grid w-full gap-6">
    <FlowChart title="Order fulfillment" note="Linden Supply · November" paths={[
      { source: "Web", outcome: "Courier", value: 1790 },
      { source: "Web", outcome: "Pickup", value: 530 },
      { source: "App", outcome: "Courier", value: 348 },
      { source: "App", outcome: "Pickup", value: 670 },
      { source: "App", outcome: "Locker", value: 320 },
      { source: "Phone", outcome: "Locker", value: 410 },
    ]} />
    <FlowChart title="Returned units" note="Alder Works · Winter stock" paths={[
      { source: "Outlet", outcome: "Restocked", value: 252 },
      { source: "Outlet", outcome: "Repaired", value: 103 },
      { source: "Stores", outcome: "Restocked", value: 318 },
      { source: "Stores", outcome: "Repaired", value: 176 },
      { source: "Stores", outcome: "Recycled", value: 58 },
    ]} />
  </div>;
}
