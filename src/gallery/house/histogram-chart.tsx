import { HistogramChart } from "@/house/charts/histogram-chart";

const orders = Array.from({ length: 420 }, (_, i) => Math.round(17 + 8 * Math.sin(i * 2.8) + 7 * Math.cos(i) + ((i % 7) / 2) ** 3));
const invoices = Array.from({ length: 280 }, (_, i) =>
  Math.round(2 + 6 * Math.cos(i * 0.86) + 3 * Math.sin(i * 0.2) + (i % 16) ** 2 / 13),
);

export default function HistogramSample() {
  return (
    <div className="grid w-full gap-6">
      <HistogramChart title="Order preparation" note="Slate Bakery · November" values={orders} widths={[3, 5, 10]} unit="min" />
      <HistogramChart title="Days past due" note="Fenn Studio · Paid invoices" values={invoices} widths={[2, 1, 7]} unit="days" />
    </div>
  );
}
