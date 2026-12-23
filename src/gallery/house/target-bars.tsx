import { TargetBars } from "@/house/charts/target-bars";
import { money, moneyShort, num } from "@/house/format";

export default function TargetBarsSample() {
  return (
    <div className="grid w-full gap-6">
      <TargetBars title="Invoices collected" note="Pine Ledger · December" format={money} formatAxis={moneyShort} rows={[
        { label: "Harbor", actual: 88400, target: 80000, bands: [48000, 75000] },
        { label: "Old Town", actual: 62500, target: 76000, bands: [38000, 68000] },
        { label: "Riverside", actual: 76900, target: 85000, bands: [59000, 70000] },
        { label: "North End", actual: 52900, target: 48000, bands: [29000, 43000] },
        { label: "The Mill", actual: 67800, target: 69000, bands: [31000, 59000] },
      ]} />
      <TargetBars title="Reserve stock" note="Days of cover" format={num} rows={[
        { label: "Paper rolls", actual: 16, target: 21, bands: [8, 18] },
        { label: "Ink", actual: 23, target: 18, bands: [9, 14] },
        { label: "Mailers", actual: 6, target: 15, bands: [7, 12] },
      ]} />
    </div>
  );
}
