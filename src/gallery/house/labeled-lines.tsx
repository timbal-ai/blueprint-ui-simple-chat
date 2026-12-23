import { LabeledLines } from "@/house/charts/labeled-lines";
import { dates, signal } from "./flow-data";

export default function NamedTrends() {
  return <div className="grid w-full gap-6">
    <LabeledLines title="Daily store visits" labels={dates} highlight={1} series={[
      { label: "Harbor", values: signal(980, 6, 47, 1) },
      { label: "Hillcrest", values: signal(420, 28, 62, 4) },
      { label: "Market", values: signal(715, 1, 46, 3) },
      { label: "Old Mill", values: signal(310, 4, 24, 7) },
    ]} />
    <LabeledLines title="Open requests" labels={dates} series={[
      { label: "Exchanges", values: signal(51, -1, 7, 1) },
      { label: "Returns", values: signal(34, -0.2, 9, 4) },
      { label: "Repairs", values: signal(18, 0.4, 4, 8) },
    ]} />
  </div>;
}
