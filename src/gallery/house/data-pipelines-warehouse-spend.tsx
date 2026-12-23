import { LimitBars } from "@/house/reliability/limit-bars";
export default function Spend() {
  return (
    <LimitBars
      kind="spend"
      label="Warehouse estimate"
      note="Slate · December 1–23"
      through="Dec 31"
      credits={2416}
      spent={845600}
      budget={1050000}
      forecast={1143200}
      limit={2}
      workloads={[
        { label: "Session attribution · hourly", amount: 389100 },
        { label: "Stock snapshots", amount: 126450 },
        { label: "Sales rollups · 23 runs", amount: 203000 },
        { label: "Sandbox queries", amount: 127050 },
      ]}
    />
  );
}
