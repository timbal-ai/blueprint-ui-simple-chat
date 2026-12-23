import { useId, useState } from "react";
import { words } from "@/house/locale";
import { ChartCard, ChartKey } from "./chart-card";
import { ChartWash } from "./chart-fill";
import { chartColor, chartScale } from "./chart-math";
import { PlotLabel, type ComparisonProps } from "./comparison-plot";
import { Plot } from "./plot";
import { radarProfile, type RadarAxis } from "./radar-chart-model";

export interface RadarChartProps extends ComparisonProps {
  /** Three to eight scores in the same unit. Supply all comparison values or none. */
  axes: readonly RadarAxis[];
  maximum?: number;
  series: string;
  comparison?: string;
}

export function RadarChart({ axes, maximum = 100, series, comparison = words.work.charts.previous, format, formatAxis = format, ...card }: RadarChartProps) {
  const wash = useId();
  const [at, setAt] = useState<number | null>(null);
  const profile = radarProfile(axes, maximum);
  const axis = at === null ? undefined : axes[at];
  const text = words.work.charts;
  const score = axis?.value ?? profile?.average;
  const baseline = axis?.comparison ?? profile?.baseline;
  const blue = chartColor(0);
  const earlier = chartColor(1);
  return (
    <ChartCard {...card} figure={profile && score !== undefined ? format(score) : text.missing}
      caption={profile && `${axis?.label ?? text.compare.average} · ${series}`}
      legend={profile && <ChartKey items={[
        { label: series, color: blue, value: format(score!) },
        ...(profile.comparison ? [{ label: comparison, color: earlier, mark: "dash" as const, value: format(baseline!) }] : []),
      ]} />}>
      {profile && <Plot label={card.title} labels={axes.map((item) => item.label)} scale={chartScale([profile.max])} format={formatAxis}
        customAxes={profile.nearest} height={286} at={at} onAt={setAt}
        read={(index) => {
          const item = axes[index]!;
          return `${item.label}, ${series}: ${format(item.value)}${profile.comparison ? `, ${comparison}: ${format(item.comparison!)}` : ""}`;
        }}>
        {({ width, height, at: active }) => {
          const radius = Math.min(108, width * 0.27);
          const points = (ratio: (axis: RadarAxis) => number) => axes.map((item, index) => {
            const { x, y } = profile.point(index, radius * ratio(item));
            return `${x},${y}`;
          }).join(" ");
          return (
            <g transform={`translate(${width / 2} ${height / 2})`}>
              {[0.25, 0.5, 0.75, 1].map((ratio) => <polygon key={ratio} points={points(() => ratio)} fill="none" stroke="var(--border)" />)}
              {axes.map((_, i) => {
                const { x, y } = profile.point(i, radius);
                return <line key={i} x2={x} y2={y} stroke={active === i ? blue : "var(--border)"} />;
              })}
              <defs><ChartWash id={wash} from={0.34} to={0.06} /></defs>
              <g className="chart-wipe" opacity={active === null ? 1 : 0.4}>
                <polygon points={points((item) => item.value / profile.max)} stroke={blue} strokeWidth={2} fill={`url(#${wash})`} />
                {profile.comparison && <polygon points={points((item) => item.comparison! / profile.max)} stroke={earlier} strokeWidth={1.5} strokeDasharray="4 3" fill="none" />}
              </g>
              {axes.map((item, index) => {
                const p = profile.point(index, radius * item.value / profile.max);
                const q = profile.point(index, radius * (item.comparison ?? 0) / profile.max);
                const { x, y } = profile.point(index, radius + 12);
                const middle = Math.abs(x) < 1;
                const space = middle ? Math.min(120, width / 2) : width / 2 - Math.abs(x);
                const left = middle ? -space / 2 : x < 0 ? x - space : x;
                const align = middle ? "text-center" : x < 0 ? "text-right" : "text-left";
                const top = middle ? y + Math.sign(y) * 14 : y;
                return (
                  <g key={index} className="chart-fade" opacity={active === null || active === index ? 1 : 0.4}>
                    {profile.comparison && <circle cx={q.x} cy={q.y} r={3} fill={earlier} />}
                    <circle cx={p.x} cy={p.y} r={active === index ? 5 : 3.5} fill={blue} stroke="var(--card)" />
                    <PlotLabel x={left} y={top - 8} width={space} className={align}>{item.label}</PlotLabel>
                    <PlotLabel x={left} y={top + 8} width={space} className={`${align} font-medium text-ink`}>{formatAxis(item.value)}</PlotLabel>
                  </g>
                );
              })}
            </g>
          );
        }}
      </Plot>}
    </ChartCard>
  );
}
