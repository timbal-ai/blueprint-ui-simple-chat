import { addDays, calendarDay, today } from "@/house/format";
import { DeliveryPromiseCutoff } from "@/house/stock/delivery-promise-cutoff";

export default function PromiseSample() {
  const friday = addDays(today(), (12 - calendarDay(today()).getUTCDay()) % 7);
  return <DeliveryPromiseCutoff className="max-w-md" label="Madrid · CET" date={friday} time="15:45" cutoff="16:00" transitWeekdays={1}
    holidays={["2026-12-25", "2027-01-01", "2027-01-06"]} />;
}
