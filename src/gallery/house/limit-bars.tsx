import { LimitBars } from "@/house/reliability/limit-bars";

export default function LimitSamples() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      <LimitBars label="Host load" kind="load" alert={0.8} hosts={[
        { id: "1", label: "worker-02", cpu: 0.78, memory: 0.93 },
        { id: "2", label: "search-07", cpu: 0.96, memory: 0.58 },
        { id: "3", label: "index-01", cpu: 0.64, memory: 0.6 },
        { id: "4", label: "worker-05", cpu: 0.66, memory: 0.74 },
      ]} />
      <LimitBars className="w-full max-w-lg" label="Warehouse · December" kind="spend" spent={845500} budget={1000000} forecast={1194200}
        workloads={[{ label: "Session attribution", amount: 389100 }, { label: "Stock snapshots", amount: 126450 }, { label: "Daily rollups", amount: 203000 }]} />
    </div>
  );
}
