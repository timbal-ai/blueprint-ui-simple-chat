import { toast } from "@/house/controls/toast";
import { addDays, dayMonthYear, today } from "@/house/format";
import { MarkdownLadder } from "@/house/stock/markdown-ladder";

export default function LadderSample() {
  return (
    <MarkdownLadder
      label="Quilted vest"
      className="max-w-none"
      subtitle="QV-49 · 89 in stock · Winter clearance"
      price={12500}
      initial={[15, 25, 40].map((percent, i) => ({ date: addDays(today(), 7 * (i + 1)), percent }))}
      onSchedule={(steps) => {
        toast.success(`First reduction · ${dayMonthYear(steps[0].date)}`);
      }}
    />
  );
}
