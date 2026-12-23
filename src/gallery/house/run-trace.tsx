import { RunTrace } from "@/house/reliability/run-trace";

export default function RunSample() {
  return (
    <RunTrace className="mx-auto w-full max-w-2xl" label="Nightly dbt run" started="2026-12-15T02:00Z" medianSeconds={1096} steps={[
      { id: "1", label: "stage_orders", start: 0, duration: 243, critical: true },
      { id: "2", label: "stage_accounts", start: 0, duration: 179, critical: false },
      { id: "3", label: "dim_accounts", start: 179, duration: 384, critical: false },
      { id: "4", label: "fact_order_lines", start: 243, duration: 940, critical: true },
      { id: "5", label: "daily_sales", start: 1183, duration: 291, critical: true },
    ]} />
  );
}
