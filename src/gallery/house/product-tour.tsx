import { GlyphButton } from "@/house/controls/glyph-button";
import { StatusBadge } from "@/house/state/status-badge";
import { CopySheets, MapPin, Truck, ChartBar, ClipboardCheck, Clock, FileText, Inbox, Calendar } from "@/house/icons";
import { useState } from "react";
import { ProductTour } from "@/house/access/product-tour";
import { SegmentedControl } from "@/house/controls/segmented-control";

import { Avatar } from "@/stacks/ui/avatar";
import { toast } from "@/house/controls/toast";
import { Meter } from "@/house/figures/marks";
import { sparkPath, sparkPoints } from "@/house/figures/trend-math";
import { num, pct } from "@/house/format";

function VisitTrend({ metric }: { metric: number }) {
  const current = [3, 7, 6 + metric, 8, 7, 9, 10 - metric, 13];
  const previous = [2, 4, 5, 4 + metric, 6, 8, 9, 13 / (1 + (8 - metric) / 100)];
  const points = sparkPoints(current, 220, 52);
  const last = points.at(-1)!;
  const prior = sparkPoints(previous, 220, 52).map((point) =>
    point && { ...point, y: 50 - (50 - point.y) * (previous.at(-1)! / current.at(-1)!) }
  );
  return (
    <svg viewBox="0 0 220 52" className="w-full overflow-visible" aria-hidden fill="none" strokeWidth={1.5}>
      <path d={sparkPath(prior)} stroke="currentColor" className="text-ink-tertiary" strokeDasharray="4 3" />
      <path d={sparkPath(points)} stroke="currentColor" className="text-brand" />
      <circle cx={last.x} cy={last.y} r={2.5} className="fill-card stroke-brand" />
    </svg>
  );
}

export default function TourSample() {
  const depots = ["All depots", "Mill Hill", "River Yard", "Oak Park", "Ferry Point", "South Gate"];
  const [site, setSite] = useState(0);
  const [period, setPeriod] = useState("28");
  const [saved, setSaved] = useState<null | string>(null);
  const visits = Number(period) * (site ? site + 5 : 45);
  const types = ["Installation", "Repair", "Follow-up", "Inspection", "Exchange", "Other"];
  return (
    <ProductTour
      heading="Dispatch reports"
      description="Explore service volume and how the crew spends its time."
      extra={
        <div className="grid h-full gap-4 rounded-xl bg-card p-5">
          <p className="text-heading font-medium">Recent visits · {depots[site]}</p>
          {["Nina Vega", "Rae Chen", "Jo Vale", "Max Luna", "Bo Finn"].map((name, i) => (
            <div className="flex items-center gap-2 border-t border-hairline pt-3" key={name}>
              <Avatar name={name} size="sm" />
              <div className="mr-auto">
                <span className="text-sm font-medium text-ink">{name}</span>
                <p className="text-xs text-ink-secondary">
                  {types[(i + site) % 6]} · {num(i * 6 + 4)} min
                </p>
              </div>
              <StatusBadge progress={i % 2 ? "complete" : "partial"}>{i % 2 ? "Closed" : "On site"}</StatusBadge>
            </div>
          ))}
        </div>
      }
      onEnd={(reason) => {
        toast.success(reason === "skip" ? "Tour skipped" : "Tour complete");
      }}
      steps={[
        {
          id: "depot",
          area: "rail",
          label: "Depots",
          tip: "Select a depot to isolate its work, or return to the combined report.",
          target: (
            <div className="flex h-full flex-col gap-3 rounded-xl bg-(--sidebar) p-3 text-rail-ink-active">
              <div className="flex items-center gap-2 p-2 font-medium">
                <Truck />
                <div>
                  Inkstone<p className="text-xs opacity-75">Field operations</p>
                </div>
              </div>
              {depots.map((name, i) => (
                <button
                  key={name}
                  onClick={() => {
                    setSite(i);
                    setSaved(null);
                  }}
                  aria-pressed={site === i}
                  className="flex items-center gap-2 rounded-lg p-2 text-left hover:bg-sidebar-selected aria-pressed:bg-sidebar-selected"
                >
                  {i ? <MapPin /> : <ChartBar />}
                  {name}
                </button>
              ))}
              <p className="px-2 text-xs opacity-75">Saved reports</p>
              {["Weekly rounds", "Quarter review"].map((name, i) => (
                <button
                  className="flex items-center gap-2 rounded-lg p-2 text-left hover:bg-sidebar-selected aria-pressed:bg-sidebar-selected"
                  key={name}
                  aria-pressed={saved === name}
                  onClick={() => {
                    setSite(0);
                    setPeriod(i ? "91" : "7");
                    setSaved(name);
                  }}
                >
                  <Calendar />
                  {name}
                </button>
              ))}
              <div className="mt-auto flex items-center gap-2">
                <Avatar name="Rae Chen" size="sm" />
                <div>
                  Rae Chen<p className="text-xs opacity-75">Shift lead</p>
                </div>
              </div>
            </div>
          ),
        },
        {
          id: "period",
          area: "filter",
          label: "Period",
          tip: "Switch between a week, four weeks and a full quarter.",
          target: (
            <div className="flex flex-wrap items-center justify-between gap-2 p-2">
              <p className="font-medium">{saved ?? depots[site]}</p>
              <SegmentedControl
                aria-label="Days"
                options={["7", "28", "91"].map((value) => ({ value, label: `${value}d` }))}
                value={period}
                onValueChange={(v) => {
                  setSaved(null);
                  setPeriod(v);
                }}
              />
            </div>
          ),
        },
        {
          id: "stats",
          area: "metrics",
          label: "Volume",
          tip: "Compare the work completed with the previous period.",
          target: (
            <div className="grid gap-3 sm:grid-cols-3">
              {["Visits", "First fixes", "Return visits"].map((label, i) => (
                <div className="rounded-xl bg-card p-4" key={label}>
                  {label}
                  <p className="my-2 text-figure tabular-nums font-medium">{num(Math.round(visits * [1, 0.81, 0.19][i]))}</p>
                  <p className="mb-3 text-xs">+{num(8 - i)}% on prior period</p>
                  <VisitTrend metric={i} />
                </div>
              ))}
            </div>
          ),
        },
        {
          id: "mix",
          area: "list",
          label: "Work mix",
          tip: "See which jobs take the largest share of visits.",
          target: (
            <div className="grid h-full gap-4 rounded-xl bg-card p-5">
              Service mix · {num(visits)} visits
              {types.map((name, i) => {
                const fraction = [0.36, 0.25, 0.17, 0.11, 0.08, 0.03][i];
                const Icon = [ClipboardCheck, Truck, Clock, FileText, Inbox, Calendar][i];
                return (
                  <div className="flex items-center gap-3" key={name}>
                    <Icon aria-hidden />
                    <div className="flex-1">
                      <div className="mb-1 flex justify-between">
                        {name}
                        <span>
                          {num(Math.round(visits * fraction))} · {pct(fraction)}
                        </span>
                      </div>
                      <Meter className="w-full" value={fraction} />
                    </div>
                  </div>
                );
              })}
            </div>
          ),
        },
        {
          id: "copy",
          area: "share",
          label: "Share",
          tip: "Copy a summary for the shift handoff.",
          target: (
            <GlyphButton
              label="Copy summary"
              onClick={() =>
                void navigator.clipboard.writeText(`${depots[site]} · ${period} days · ${num(visits)} visits`).then(
                  () => toast.success("Summary copied"),
                  () => toast.error("Could not copy"),
                )
              }
            >
              <CopySheets />
            </GlyphButton>
          ),
        },
      ]}
    />
  );
}
