import { addDays, calendarDay, today } from "@/house/format";
import { DeliveryPromiseCutoff } from "@/house/stock/delivery-promise-cutoff";

export default function PromiseSample() {
  const next = addDays(today(), (12 - calendarDay(today()).getUTCDay()) % 7);
  const friday = next === "2026-12-25" ? addDays(next, 14) : next === "2027-01-01" ? addDays(next, 7) : next;
  return (
    <DeliveryPromiseCutoff
      className="max-w-none"
      subtitle="Metro dispatch · Weekdays only"
      label="Madrid · CET"
      date={friday}
      time="15:45"
      cutoff="16:00"
      transitWeekdays={1}
      holidays={["2026-12-25", "2027-01-01", "2027-01-06"]}
    />
  );
}
