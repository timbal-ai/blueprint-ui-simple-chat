import { HealthStrip } from "@/house/reliability/health-strip";
import { time } from "@/house/format";

const now = "2026-12-15T15:00Z";
export default function Freshness() {
  return (
    <HealthStrip
      kind="table"
      label="Dataset freshness"
      note={`15 min checks · ${time(now)}`}
      limit={6}
      now={now}
      rows={["Drift", "Copper", "Quarry", "Fjord", "Cape", "West"]
        .flatMap((feed, i) =>
          ["entries", "changes", "owners", "spaces", "agents", "audits", "teams", "versions", "labels", "tags"].map((entity, j) => {
            const label = feed.toLowerCase() + "." + entity;
            return {
              label,
              id: label,
              context: `${feed} · ingest_${feed.toLowerCase()}`,
              updated: new Date(Date.parse(now) - (j ? j + i : [273, 161, 84, 33, 27, 7][i]) * 60000).toISOString(),
              slaMinutes: [120, 90, 180, 60, 45, 30][i],
            };
          }),
        )
        .sort((a, b) => a.updated.localeCompare(b.updated))}
    />
  );
}
