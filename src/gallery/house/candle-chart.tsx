import { CandleChart } from "@/house/charts/candle-chart";
import { addDays, dayMonth, money, num } from "@/house/format";

function market(length: number, price: (i: number) => number) {
  return Array.from({ length }, (_, i) => {
    const open = price(i);
    const close = price(i + 1);
    return {
      label: dayMonth(addDays("2026-11-02", i + 2 * Math.floor(i / 5))),
      open,
      close,
      high: Math.max(open, close) + 0.4 + Math.cos(i) ** 2,
      low: Math.min(open, close) - 0.5 - Math.sin(i) ** 2,
      volume: Math.round(23000 + 8700 * Math.sin(i * 2.48) + Math.abs(close - open) * 6500),
    };
  });
}
const shares = market(35, (i) => 42 + i * 0.34 + 2 * Math.sin(i * 0.52) + 1.2 * Math.sin(i * 2.8));
const grain = market(20, (i) => 78 - i * 0.72 + 2 * Math.sin(i * 1.27));

export default function CandleSample() {
  return (
    <div className="grid w-full gap-6">
      <CandleChart title="Alder Foods" note="ALDF · Daily" points={shares} format={(v) => money(v, true)} formatAxis={money} />
      <CandleChart title="Milling wheat" note="Vale Exchange · Cents per kilo" points={grain} format={(v) => num(v, 2)} />
    </div>
  );
}
