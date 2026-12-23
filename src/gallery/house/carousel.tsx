import { money, pctMoved } from "@/house/format";
import { Carousel } from "@/house/record/carousel";

const branches = [
  { id: "Portland · Pearl", sales: 23750, growth: 0.13 },
  { id: "Salem · Central", sales: 14250, growth: 0.08 },
  { id: "Eugene · Market", sales: 19410, growth: -0.04 },
  { id: "Bend · Old Mill", sales: 18220, growth: 0.06 },
  { id: "Newport · Bayfront", sales: 11770, growth: 0.09 },
  { id: "Astoria · Port", sales: 15280, growth: -0.03 },
];

export default function CarouselSample() {
  return <Carousel label="Weekly sales by store" multiple slides={branches.map(({ id, sales, growth }) => ({
    id, content: <article className="rounded-(--r-card) bg-card p-5 text-body text-ink-secondary shadow-(--shadow-surface)">
      <h3>{id}</h3><p className="my-2 text-2xl font-medium text-ink">{money(sales)}</p>
      <p className="text-xs">{pctMoved(growth)} vs last week</p>
    </article>,
  }))} />;
}
