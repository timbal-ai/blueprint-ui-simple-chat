import { useState } from "react";
import { ShareCard } from "@/house/charts/share-card";
import { squarify, treeRows } from "@/house/charts/treemap-chart-model";
import { usePlotWidth } from "@/house/controls/line-plot";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { dayMonth, minorCurrency, today } from "@/house/format";
import { words } from "@/house/locale";
import { ReportView } from "@/house/report/report-view";
import type { ReportState } from "@/house/report/report-model";
import { CryptoSwap, type CryptoSwapProps } from "./crypto-swap";
import { type Due, type Entry, total } from "./ledger";
import { Desk } from "./finance-ui";

export interface TreasuryOverviewProps extends CryptoSwapProps {
  holdings: readonly Entry[];
  /** All report facts use the treasury's reporting currency. */
  flows: Due[];
}
function Holdings({ title, holdings, format }: { title: string; holdings: readonly Entry[]; format: (value: number) => string }) {
  const { frame, width } = usePlotWidth();
  const { rows, total } = treeRows(
    holdings.map((r) => ({ label: r.label, value: r.amount })),
    format,
  );
  const height = width < 350 ? 154 : 132;
  return (
    <ShareCard
      title={title}
      rows={rows}
      layout="map"
      total={format(total)}
      className="[&>div]:mt-2 [&>div:first-child]:mt-0 [&_.chart-figure]:text-figure!"
    >
      {(active) => (
        <div ref={frame} className="relative" style={{ height }}>
          {squarify(rows, width, height).map((tile) => {
            const r = rows[tile.index];
            return (
              <div
                key={tile.index}
                data-share={tile.index}
                className="absolute overflow-hidden rounded-lg border border-card p-2 text-xs"
                style={{
                  left: tile.x,
                  top: tile.y,
                  width: tile.width,
                  height: tile.height,
                  background: `color-mix(in srgb, ${r.color} ${tile.index === 0 ? 36 : 55}%, var(--card))`,
                  opacity: active === null || active === tile.index ? 1 : 0.45,
                }}
              >
                {tile.width > 42 && tile.height > 30 && <div className="truncate font-medium">{r.name}</div>}
                {tile.height > 48 && tile.width > 46 && (
                  <div>
                    {tile.width > 104 ? `${r.amount} · ` : ""}
                    {r.percent}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </ShareCard>
  );
}
export function TreasuryOverview({ holdings, flows, ...swap }: TreasuryOverviewProps) {
  const { desk: s, portfolio: p } = words.work.money,
    { format } = minorCurrency(swap.currency);
  const [view, set] = useState("overview");
  const [state, change] = useState<ReportState>({
    period: "30d",
    compare: false,
    metrics: ["net"],
    dim: "day",
    split: null,
    chart: "bars",
    cumulative: false,
    filters: {},
  });
  const navigation = (
    <SegmentedControl
      size="sm"
      value={view}
      onValueChange={set}
      aria-label={swap.label}
      options={[
        { value: "overview", label: s.overview },
        { value: "flows", label: s.report, disabled: !flows.length },
      ]}
    />
  );
  return (
    <Desk label={swap.label} className={swap.className}>
      {view !== "overview" && navigation}
      {view === "overview" ? (
        <CryptoSwap {...swap} navigation={navigation} allocation={<Holdings title={p.assets} holdings={holdings} format={format} />} />
      ) : (
        <ReportView
          facts={flows}
          state={state}
          onChange={change}
          today={today()}
          defaultPeriod="30d"
          dataset={{
            day: (r) => r.date,
            metrics: [
              { id: "net", label: s.net, scale: "currency", format, value: total, cumulative: true, summary: "total" },
              {
                id: "out",
                label: s.outgoing,
                scale: "currency",
                format,
                value: (rows) => -total(rows.filter((r) => r.amount < 0)),
                cumulative: true,
                summary: "total",
              },
            ],
            dimensions: [
              { id: "day", label: s.period, plural: words.work.money.notice.days, kind: "time", key: (r) => r.date, name: dayMonth },
              { id: "type", label: s.method, plural: s.actions, kind: "category", key: (r) => r.label, name: (key) => key },
            ],
            filters: ["type"],
          }}
        />
      )}
    </Desk>
  );
}
