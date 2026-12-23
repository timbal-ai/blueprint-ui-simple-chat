import { HealthStrip } from "@/house/reliability/health-strip";
import { time } from "@/house/format";

const now = "2026-12-15T15:00Z";
const feeds = [
  "Drift",
  "Copper",
  "Quarry",
  "Fjord",
  "Cape",
  "West",
  "Vista",
  "Ember",
  "Reef",
  "Loom",
  "Vale",
  "Shore",
  "Fern",
  "Mint",
  "Ridge",
  "Orbit",
  "Basin",
  "Pike",
  "Opal",
  "Peak",
  "Dawn",
  "Dune",
  "Bay",
  "Rune",
  "Mesa",
];

export default function Feeds() {
  return (
    <HealthStrip
      kind="source"
      label="Import schedule"
      note={`25 connections · ${time(now)}`}
      limit={5}
      now={now}
      rows={feeds.map((label, i) => {
        const interval = [30, 60, 15, 10, 45][i % 5];
        const due = Date.parse(now) + ([-180, -77, -18][i] ?? interval - 1 - (i % 8)) * 60000;
        return {
          label,
          id: label,
          interval,
          context: ["Sales", "Subscriptions", "Tickets", "Inventory", "Ledger"][i % 5],
          logo: <span className="grid size-6 place-items-center rounded-md bg-fill text-xs">{label[0]}</span>,
          lastSync: new Date(due - interval * 60000).toISOString(),
          due: new Date(due).toISOString(),
          failure: i === 0 ? { since: new Date(due).toISOString(), message: "Expired grant", missed: 7, held: 12 } : undefined,
        };
      })}
    />
  );
}
