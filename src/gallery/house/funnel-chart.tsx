import { FunnelChart } from "@/house/charts/funnel-chart";

export default function Funnels() {
  return <div className="grid w-full gap-6">
    <FunnelChart title="Store checkout" note="Elmbay · November" steps={[
      { label: "Viewed item", value: 28460 }, { label: "Added to bag", value: 12540 },
      { label: "Checkout", value: 8062 }, { label: "Paid", value: 6420 },
    ]} />
    <FunnelChart title="Sample requests" note="Oriole Textiles · Autumn collection" steps={[
      { label: "Requested", value: 948 }, { label: "Delivered", value: 902 },
      { label: "Quote sent", value: 547 }, { label: "Ordered", value: 287 }, { label: "Reordered", value: 103 },
    ]} />
  </div>;
}
