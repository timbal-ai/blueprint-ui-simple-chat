import { toast } from "@/house/controls/toast";
import { addDays, dayMonth, minorCurrency } from "@/house/format";
import { PriceCalendar } from "@/house/stock/price-calendar";

export default function FaresSample() {
  return <PriceCalendar label="LIS – AMS" className="max-w-sm"
    fares={Object.fromEntries(Array.from({ length: 92 }, (_, i) => [addDays("2027-03-01", i), 8200 + (i * 13 % 17) * 400]))}
    onContinue={({ from, to, total }) => { toast.success(`${dayMonth(from)} – ${dayMonth(to)} · ${minorCurrency().format(total)}`); }} />;
}
