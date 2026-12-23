import { useState } from "react";
import { ProductTour } from "@/house/access/product-tour";
import { Select } from "@/house/controls/select";
import { toast } from "@/house/controls/toast";
import { MetricStrip } from "@/house/figures/metric-strip";
import { Meter } from "@/house/figures/marks";
import { num } from "@/house/format";

export default function TourSample() {
  const [site, setSite] = useState("ridge");
  const booked = site === "ridge" ? 17 : 12;
  return <ProductTour onEnd={(reason) => { toast.success(reason === "skip" ? "Tour skipped" : "Tour complete"); }} steps={[
    { id: "site", label: "Choose a depot", tip: "Switch depots to update today’s dispatch list.", target:
      <Select label="Depot" value={site} onValueChange={setSite} options={[{ value: "ridge", label: "Ridge Road" }, { value: "mill", label: "Mill Hill" }]} /> },
    { id: "jobs", label: "Check open work", tip: "Unassigned visits still need a driver before departure.", target:
      <MetricStrip label="Today's visits" metrics={[{ label: "Booked", value: num(booked) }, { label: "Unassigned", value: num(booked - 10) }]} /> },
    { id: "space", label: "Check capacity", tip: "Reserve remaining slots for urgent visits.", target:
      <div className="grid gap-3 rounded-(--r-card) bg-card p-4 text-body shadow-(--shadow-surface)">
        <p>Van slots · {num(booked)} / {num(20)}</p><Meter value={booked / 20} className="w-full" />
      </div> },
  ]} />;
}
