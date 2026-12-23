import { useId, useState } from "react";
import { toggleLine } from "@/house/controls/line-plot";
import { monotonePath } from "@/house/figures/trend-math";
import { pct } from "@/house/format";
import { words } from "@/house/locale";
import { ChartCard } from "./chart-card";
import { ChartWash } from "./chart-fill";
import { bandPath, chartScale } from "./chart-math";
import { Plot,TipRow } from "./plot";
import type { ShareProps } from "./share-model";
import { stackLayers, type StackSeries } from "./stack-chart-model";

export interface StackChartProps extends Omit<ShareProps, "items"> {
  labels: readonly string[];
  series: readonly StackSeries[];
  shape?: "area" | "columns";
  formatAxis?: (n: number) => string;
  height?: number;
  /** Show totals and shares across the whole period alongside the current values. */
  breakdown?: boolean;
  compactBreakdown?: boolean;
}

export function StackChart({ labels, series, shape = "area", format, formatAxis = format, height, breakdown,compactBreakdown, ...card }: StackChartProps) {
  const [hidden, setHidden] = useState<string[]>([]);
  const [at, setAt] = useState<number | null>(null);
  const wash = useId();
  const text = words.work.charts;
  const { rows, visible, layers, totals, sum, muted } = stackLayers(series, labels.length, hidden);
  const columns = shape === "columns" || labels.length === 1;
  const index = Math.min(at ?? Infinity, totals.length - 1);
  if (index < 0) return <ChartCard {...card} figure={text.missing}>{null}</ChartCard>;
  const read = (i: number) => [
    `${labels[i]}: ${format(totals[i]!)}`, ...visible.map(row => `${row.label}: ${format(row.values[i]!)}`),
  ].join(", ");
  const legend = (
    <div className={breakdown ? "divide-y divide-hairline tabular-nums" : "flex flex-wrap gap-x-4 tabular-nums"}>
      {breakdown && (
        <div className="grid grid-cols-4 pb-2 text-right text-xs text-ink-secondary">
          <span /><span>{labels[index]}</span><span>{text.shareTotal}</span><span>{text.sharePart}</span>
        </div>
      )}
      {rows.map(row => (
        <button key={row.id} type="button" aria-pressed={row.visible} disabled={row.visible && visible.length === 1}
          onClick={() => setHidden(toggleLine(series.map(item => item.id), muted, row.id))}
          className={breakdown
            ? "grid min-h-12 w-full grid-cols-4 items-center rounded-md text-right text-xs wrap-anywhere hover:bg-fill-hover @md/chart:text-body"
            : "flex min-h-9 min-w-0 items-center gap-2 rounded-md hover:bg-fill-hover"}>
          <span className="flex min-w-0 items-center gap-1.5 text-left text-ink-secondary">
            <i className="size-2 shrink-0 rounded-full" style={{ background: row.visible ? row.color : "var(--border)" }} />
            <span className={row.visible ? "wrap-anywhere" : "line-through wrap-anywhere"}>{row.label}</span>
          </span>
          <span className="font-medium">{row.visible ? format(row.values[index]!) : "—"}</span>
          {breakdown && row.visible && <><span>{format(row.sum)}</span><span>{pct(sum ? row.sum / sum : 0)}</span></>}
        </button>
      ))}
    </div>
  );
  return (
    <ChartCard {...card} figure={compactBreakdown ? <span className="text-display">{format(sum)}</span> : format(totals[index]!)} caption={compactBreakdown ? text.shareTotal : labels[index]} legend={compactBreakdown?undefined:legend}
      actions={card.actions ?? (breakdown && !compactBreakdown ? `${text.shareTotal} · ${format(sum)}` : null)}>
      {compactBreakdown&&<div className="mb-2 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-5">
        {rows.map(row=><button key={row.id} type="button" className="min-h-11 rounded-lg px-1 text-left text-xs hover:bg-fill-hover focus-visible:ring focus-visible:ring-brand" aria-pressed={row.visible} disabled={row.visible&&visible.length===1} onClick={()=>setHidden(toggleLine(series.map(s=>s.id),muted,row.id))}>
          <span className={row.visible?"":"line-through"}><i className="mr-1 inline-block size-2 rounded-sm" style={{background:row.color}}/>{row.label}</span>
          <span className="mt-1 block text-ink-secondary">{row.visible?<><span className="text-figure font-medium text-ink">{format(row.sum)}</span> · {pct(sum?row.sum/sum:0)}</>:"—"}</span>
        </button>)}
      </div>}
      <Plot label={card.title} labels={labels.map(label => label.length > 16 ? "" : label)}
        tip={compactBreakdown?i=><><TipRow label={labels[i]} value={format(totals[i]!)}/>{visible.map(row=><TipRow key={row.id} label={row.label} color={row.color} value={format(row.values[i]!)}/>)}</>:undefined}
        layout={columns ? "columns" : "points"} scale={chartScale(totals)} format={formatAxis} height={height}
        read={read} at={at} onAt={setAt} cursor={false}>
        {({ x, y, at: active, step, height: floor }) => (
          <>
            <defs>
              <ChartWash id={wash} color={visible[0]!.color} from={columns ? 1 : 0.44} to={columns ? 0.62 : 0.06} />
            </defs>
            <g className={columns ? "chart-grow" : "chart-wipe"}>
              {layers.map((layer, j) => {
                const row = visible[j]!;
                const width = Math.min(42, step * 0.76);
                if (columns) return (
                  <g key={row.id} fill={j ? row.color : `url(#${wash})`}>
                    {layer.map(({ from, to }, i) => (
                      <rect key={i} x={x(i) - width / 2} y={y(to)} width={width} rx={Math.min(3, width / 5)}
                        height={Math.max(0, y(from) - y(to) - (from ? 1 : 0))}
                        opacity={active === null || active === i ? 1 : 0.4} />
                    ))}
                  </g>
                );
                const top = layer.map(({ to }, i) => ({ x: x(i), y: y(to) }));
                const base = layer.map(({ from }, i) => ({ x: x(i), y: y(from) }));
                return (
                  <g key={row.id}>
                    <path d={bandPath(top, base)} fill={j ? row.color : `url(#${wash})`} opacity={j ? 0.56 : 1} />
                    <path d={monotonePath(top)} fill="none" stroke={j ? "var(--card)" : row.color} strokeWidth={1.5} />
                  </g>
                );
              })}
            </g>
            {!columns && active !== null && (
              <g>
                <line x1={x(active)} x2={x(active)} y2={floor} stroke="var(--ink-tertiary)" />
                {layers.map((layer, j) => <circle key={j} cx={x(active)} cy={y(layer[active]!.to)} r={4} fill={visible[j]!.color} stroke="var(--card)" strokeWidth={2} />)}
              </g>
            )}
          </>
        )}
      </Plot>
    </ChartCard>
  );
}
