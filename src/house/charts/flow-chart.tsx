import { useId } from "react";
import { usePlotWidth } from "@/house/controls/line-plot";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { ChartCard } from "./chart-card";
import { ChartWash } from "./chart-fill";
import { chartColor } from "./chart-math";
import { flowLayout, type FlowPath } from "./flow-chart-model";
import { useMarkReader } from "./use-mark-reader";

export interface FlowChartProps {
  title: string;
  note?: string;
  paths: readonly FlowPath[];
  format?: (n: number) => string;
}

export function FlowChart({ title, note, paths, format = num }: FlowChartProps) {
  const wash = useId();
  const { frame, width } = usePlotWidth();
  const margin = Math.min(136, width * 0.29);
  const { sources, outcomes, links, total, height } = flowLayout(paths, margin - 10);
  const describe = (i: number) => `${links[i].source} → ${links[i].outcome}`;
  const { reader, at, pick } = useMarkReader(title, links.length, i => `${describe(i)}: ${format(links[i].value)}`);
  const main = links.reduce((best, item) => item.value > best.value ? item : best, links[0]);
  const active = at ?? main?.index;
  const span = Math.max(1, width - margin * 2);
  const text = words.work.charts;
  return (
    <ChartCard title={title} note={note} figure={links.length ? format(at === null ? total : links[at].value) : text.missing}
      caption={at === null ? text.allPaths : describe(at)} className="[&_.chart-figure+p_span]:whitespace-normal [&_.chart-figure+p_span]:wrap-anywhere">
      <div ref={frame} {...reader} className="chart-reader relative touch-pan-y" style={{ height }}>
        {width > 0 && <>
          <svg aria-hidden width={span} height={height} className="chart-wipe absolute overflow-visible" style={{ left: margin }} fill="none">
            <defs>
              <ChartWash across id={`${wash}-lit`} from={0.5} to={0.2} />
              <ChartWash across id={`${wash}-rest`} color={chartColor(2)} from={0.55} to={0.25} />
            </defs>
            {[...links].sort((a, b) => Number(a.index === active) - Number(b.index === active)).map(({ index, from, to, size }) => {
              const ribbon = (half: number) => `M0 ${from - half}C${span / 2} ${from - half} ${span / 2} ${to - half} ${span} ${to - half}
                V${to + half}C${span / 2} ${to + half} ${span / 2} ${from + half} 0 ${from + half}Z`;
              const lit = active === index;
              return (
                <g key={index} onPointerDown={() => pick(index)} onPointerMove={() => pick(index)}
                  className="chart-fade" opacity={lit || at === null ? 1 : 0.4}>
                  <path d={ribbon(size / 2)} fill={`url(#${wash}-${lit ? "lit" : "rest"})`} />
                  {size < 8 && <path d={ribbon(4)} fill="transparent" />}
                </g>
              );
            })}
          </svg>
          {[sources, outcomes].map((side, right) => side.map(({ label, value, indices, size, y }) => {
            const lit = indices.includes(active);
            const largest = indices.reduce((best, i) => links[i].value > links[best].value ? i : best);
            return (
              <div key={`${right}-${label}`} className={`chart-fade absolute -translate-y-1/2 text-xs wrap-anywhere ${right ? "right-0 pl-2.5" : "left-0 pr-2.5 text-right"}`}
                style={{ top: y, width: margin, opacity: lit || at === null ? 1 : 0.4 }}
                onPointerDown={() => pick(largest)} onPointerMove={() => pick(largest)}>
                <i className={`absolute top-1/2 w-1 -translate-y-1/2 rounded-xs ${right ? "left-0" : "right-0"}`}
                  style={{ height: Math.max(2, size), background: chartColor(lit ? 0 : 1) }} />
                <span className="font-medium">{label}</span>
                <span className="block text-ink-secondary tabular-nums">{format(value)}</span>
              </div>
            );
          }))}
        </>}
      </div>
    </ChartCard>
  );
}
