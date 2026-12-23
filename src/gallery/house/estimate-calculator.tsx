import { EstimateCalculator } from "@/house/record/estimate-calculator";

export default function EstimateSample() {
  return <EstimateCalculator people={32} hours={8} rate={5625} currency="USD" tasks={[
    { label: "Invoice checks", percent: 65, rampWeeks: 8 },
    { label: "Order entry", percent: 80, rampWeeks: 4 },
    { label: "Returns", percent: 45, rampWeeks: 12 },
    { label: "Reporting", percent: 70, rampWeeks: 6 },
  ]} />;
}
