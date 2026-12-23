import { SinceVisit } from "@/house/charts/since-visit";
import { money, moneyShort, num } from "@/house/format";
import { dates } from "./flow-data";

export default function VisitChanges() {
  return <div className="grid w-full gap-6">
    <SinceVisit title="Operating balance" opening={32400} visit={14} format={money} formatAxis={moneyShort}
      entries={dates.map((label, i) => ({ label, changes: [
        { label: "Paid invoices", amount: 170 + (i * 137) % 505 },
        { label: "Supplier bills", amount: i % 6 === 1 ? -1090 : 0 },
        { label: "Processing fees", amount: -18 },
      ] }))} />
    <SinceVisit title="Units in stock" opening={2175} visit={17} format={num}
      entries={dates.map((label, i) => ({ label, changes: [
        { label: "Deliveries", amount: i % 8 === 0 ? 314 : 0 },
        { label: "Orders shipped", amount: -38 - (i * 47) % 42 },
        { label: "Returns", amount: i % 7 },
      ] }))} />
  </div>;
}
