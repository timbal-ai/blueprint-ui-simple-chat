import { UptimeStrips } from "@/house/charts/uptime-strips";
import { addDays } from "@/house/format";

const end = "2026-12-23";
const service = (label: string, failed: number[], count = 90) => ({
  label, days: Array.from({ length: count }, (_, i) => ({
    date: addDays(end, i + 1 - count), slow: i % 9 === 1 ? 16 : 0, down: failed.includes(i) ? i + 7 : 0,
  })),
});

export default function Availability() {
  return <div className="grid w-full gap-6">
    <UptimeStrips title="Elmbay storefront" end={end} services={[
      service("Catalog", [16]), service("Checkout", [45, 46]), service("Payments", []), service("Tracking", [72]),
    ]} />
    <UptimeStrips title="Rook Logistics" end={end} services={[
      service("Scanner network", [51]), service("Label printing", []), service("Locker access", [29], 54),
    ]} />
  </div>;
}
