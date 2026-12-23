import { FilterableTable } from "@/house/list/filterable-table";
import type { Subscription } from "@/house/list/portfolio";
import { addDays, today } from "@/house/format";

const rows = Array.from({ length: 52 }, (_, i): Subscription => {
  const status = ["Current", "Pilot", "Current", "Late", "Current", "Ended", "Current", "Current", "Current"][i % 9];
  const seats = 12 + i * 2;
  const monthly = status === "Ended" || status === "Pilot" ? 0 : seats * (i % 3 ? 1800 : 3200);
  return {
    id: `NW-${482 + i}`,
    name: `${["Alder", "Oak", "River", "Ember", "Juniper", "Forest", "Moss", "Slate", "Ink", "Elm", "Blue", "Pine", "Rose"][i % 13]} ${["Works", "Press", "Studio", "Supply"][Math.floor(i / 13)]}`,
    status,
    progress: status === "Current" ? "complete" : status === "Pilot" ? "partial" : "none",
    monthly,
    arrears: status === "Late" ? monthly : 0,
    seats,
    used: Math.floor(seats * (0.45 + (i % 6) * 0.1)),
    plan: i % 3 ? "Studio" : "Agency",
    lastVisit: addDays(today(), -(i % 17)),
    owner: ["Nina Vega", "Max Luna", "Rae Chen", "Jo Vale", "Bo Finn"][i % 5],
  };
});
export default function SubscriptionSample() {
  return (
    <FilterableTable
      title="Subscriptions"
      description="Inkstone · Monthly billing and licensed staff"
      updated="2026-12-22T13:30:00Z"
      rows={rows}
    />
  );
}
