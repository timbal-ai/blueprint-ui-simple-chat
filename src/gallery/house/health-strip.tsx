import { HealthStrip } from "@/house/reliability/health-strip";

export default function HealthSample() {
  return (
    <HealthStrip
      label="Production services"
      kind="service"
      note="12 endpoints · 20 s probes · p95 over 10 min"
      rows={[
        "Dispatch",
        "Identity",
        "Events",
        "Workers",
        "Exports",
        "Lookup",
        "Session",
        "Files",
        "Invoicing",
        "Catalog",
        "Delivery",
        "Archive",
      ].map((label, i) => ({
        id: label,
        label,
        ms: [64, 72, 310, 59, 136, 124, 75, 48, 73, 28, 143, 81][i],
        target: 200,
      }))}
    />
  );
}
