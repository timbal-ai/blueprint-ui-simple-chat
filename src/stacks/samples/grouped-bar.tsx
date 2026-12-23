import { GroupedBar, type GroupedBarSeries } from "@/stacks/ui/grouped-bar";

const MONTHS = ["May", "Jun", "Jul", "Aug", "Sep", "Oct"];

// One value per month, in the same order as MONTHS.
const SERIES: GroupedBarSeries[] = [
  { name: "Online", values: [18_200, 19_400, 21_100, 20_300, 22_800, 24_600] },
  { name: "In store", values: [14_100, 13_800, 15_200, 16_400, 15_900, 17_300] },
];

export default function GroupedBarSample() {
  return (
    <div className="w-full max-w-xl">
      <GroupedBar
        categories={MONTHS}
        series={SERIES}
        format={(value) => `$${value.toLocaleString("en-US")}`}
        formatAxis={(value) => (value === 0 ? "$0" : `$${value / 1000}k`)}
        groupLabel={(month) => `${month} 2026`}
        label="Revenue by channel, May to Oct 2026"
      />
    </div>
  );
}
