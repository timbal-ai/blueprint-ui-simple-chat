import { RankChart } from "@/house/charts/rank-chart";
import { money, moneyShort, num } from "@/house/format";

export default function RankChartSample() {
  return (
    <div className="grid w-full gap-6">
      <RankChart title="New contracts" note="Quarterly sales by rep" format={money} formatAxis={moneyShort} target={40000} rows={[
        { label: "Tess Ruiz", value: 42800 },
        { label: "Finn Ali", value: 36100 },
        { label: "Jo Chen", value: 54200 },
        { label: "Mika Dale", value: 47800 },
        { label: "Ada Marin", value: 29100 },
        { label: "Leo Fox", value: 19400 },
      ]} />
      <RankChart title="Bread thrown away" note="Last two weeks" format={(share) => `${num(share)}%`} target={8} aim="limit" rows={[
        { label: "Harbour", value: 14 },
        { label: "Station", value: 9 },
        { label: "Market", value: 6 },
        { label: "Mill Lane", value: 5 },
      ]} />
      <RankChart title="Store visits" note="Yesterday" format={num} shape="bars" rows={[
        { label: "Station", value: 238 },
        { label: "Seafront", value: 641 },
        { label: "Arcade", value: 489 },
        { label: "Midtown", value: 318 },
        { label: "Junction", value: 354 },
      ]} />
    </div>
  );
}
