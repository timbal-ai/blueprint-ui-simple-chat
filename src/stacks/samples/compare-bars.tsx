import { CompareBars, type CompareBarsPeriod } from "@/stacks/ui/compare-bars";

// The newest period first; `compare` sets each one against the next in the list. null is a day still to come.
const PERIODS: CompareBarsPeriod[] = [
  {
    id: "this-week",
    label: "This week",
    range: "Nov 2 – 8",
    values: [42.8, 118.4, 36.15, 74.9, null, null, null],
    days: ["Mon, Nov 2", "Tue, Nov 3", "Wed, Nov 4", "Thu, Nov 5", "Fri, Nov 6", "Sat, Nov 7", "Sun, Nov 8"],
  },
  {
    id: "last-week",
    label: "Last week",
    range: "Oct 26 – Nov 1",
    values: [58.2, 31.75, 96.4, 44.1, 132.6, 87.3, 24.95],
    days: ["Mon, Oct 26", "Tue, Oct 27", "Wed, Oct 28", "Thu, Oct 29", "Fri, Oct 30", "Sat, Oct 31", "Sun, Nov 1"],
  },
];

export default function CompareBarsSample() {
  return (
    <div className="w-full max-w-2xl">
      <CompareBars
        title="Spending"
        labels={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]}
        periods={PERIODS}
        describe={({ count, length, complete }) => (complete ? `spent in total · ${length} days` : `spent so far · ${count} of ${length} days`)}
        compare
      />
    </div>
  );
}
