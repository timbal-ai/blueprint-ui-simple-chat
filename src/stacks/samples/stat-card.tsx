import { StatCard } from "@/stacks/ui/stat-card";

const usd = (value: number) => `$${Math.round(value).toLocaleString("en-US")}`;

// One value per day; `previous` is the same ten days of February.
const DAYS = ["Mar 1", "Mar 2", "Mar 3", "Mar 4", "Mar 5", "Mar 6", "Mar 7", "Mar 8", "Mar 9", "Mar 10"];
const REVENUE = [4120, 4480, 3960, 4710, 5230, 4390, 4840, 5460, 5380, 5690];
const LAST_MONTH = [3980, 4050, 3720, 4210, 4380, 4150, 4300, 4520, 4690, 4930];

export default function StatCardSample() {
  return (
    <div className="w-full max-w-xs">
      <StatCard label="Revenue" value={48_260} format={usd} delta={12.4} comparison="vs Feb 1–10" data={REVENUE} previous={LAST_MONTH} labels={DAYS} />
    </div>
  );
}
