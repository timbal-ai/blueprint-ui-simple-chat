import { MetricSwitch } from "@/house/charts/metric-switch";
import { shop, stock } from "./flow-data";

export default function Metrics() {
  return <div className="grid w-full gap-6">
    <MetricSwitch title="Elmbay · Online store" metrics={shop} />
    <MetricSwitch title="Pine Street · Inventory" metrics={stock} />
  </div>;
}
