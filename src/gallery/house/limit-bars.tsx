import { LimitBars } from "@/house/reliability/limit-bars";

export default function Hosts() {
  return (
    <LimitBars
      kind="load"
      label="Compute pressure"
      note="Top CPU · 36 machines · 10 min average at 16:00 UTC"
      alert={0.8}
      limit={12}
      sortByCpu
      hosts={Array.from({ length: 36 }, (_, i) => ({
        id: String(i),
        label: `${["ingest", "edge", "disk"][i % 3]}-${String(42 - i).padStart(2, "0")}`,
        role: (["worker", "edge", "storage"] as const)[i % 3],
        zone: ["eu-2a", "eu-2b", "na-1b", "na-1a"][i % 4],
        cpu: i < 2 ? 0.95 - i * 0.11 : (77 - i * 1.9) / 100,
        memory: (38 + (((i + 3) * 13) % 42)) / 100,
      }))}
    />
  );
}
