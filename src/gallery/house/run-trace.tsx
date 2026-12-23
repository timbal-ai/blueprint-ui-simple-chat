import { RunTrace } from "@/house/reliability/run-trace";

export default function RunSample() {
  return (
    <RunTrace
      summary={{
        status: "Partial build",
        scope: "6 longest of 163 models",
        window: "· 7 d",
        peak: 9,
        path: "24:34 / 27:20",
        models: "132 rebuilt · 19 cached · 12 blocked",
        held: "12 sales models skipped because the Drift grant expired before extraction.",
      }}
      label="Nightly dbt run"
      started="2026-12-15T02:00Z"
      medianSeconds={1560}
      steps={[
        { id: "1", label: "stage_orders", start: 0, duration: 243, critical: true },
        { id: "2", label: "stage_accounts", start: 0, duration: 179, critical: false },
        { id: "3", label: "dim_accounts", start: 179, duration: 384, critical: false },
        { id: "4", label: "fact_order_lines", start: 243, duration: 940, critical: true },
        { id: "5", label: "daily_sales", start: 1183, duration: 291, critical: true },
        { id: "6", label: "dim_offers", start: 990, duration: 441, critical: false },
        { id: "7", label: "Validation · 382 tests", start: 1474, duration: 446, critical: false },
      ]}
    />
  );
}
