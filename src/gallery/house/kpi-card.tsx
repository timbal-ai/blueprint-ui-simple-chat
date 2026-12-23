import { KpiCard } from "@/house/charts/kpi-card";
import { shop, stock } from "./flow-data";

export default function KeyFigures() {
  return <div className="grid w-full gap-4 md:grid-cols-3">
    {shop.map(metric => <KpiCard key={metric.label} title={metric.label} {...metric} />)}
    {stock.map(metric => <KpiCard key={metric.label} title={metric.label} {...metric} size="small" />)}
  </div>;
}
