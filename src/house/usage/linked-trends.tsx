import { ChartCard } from "@/house/charts/chart-card";
import { useState } from "react";
import { num, time } from "@/house/format";
import { words } from "@/house/locale";
import { ChartKey } from "@/house/charts/chart-card";
import { chartColor, chartScale, linePaths } from "@/house/charts/chart-math";
import { Plot } from "@/house/charts/plot";
import type { FigureProps } from "./figure";

export interface PairedReading {
  at: string;
  current: number;
  prior: number;
  secondary: number;
}

/** Ordered hourly readings, with both tracks in the same unit. */
export function LinkedTrends({
  readings,
  primary,
  secondary,
  target,
  unit,
  ...props
}: FigureProps & {
  readings: readonly PairedReading[];
  primary: string;
  secondary: string;
  target: number;
  unit: string;
}) {
  const { linked: say, common } = words.work.usage;
  const [at, pick] = useState<number | null>(null);
  const index = Math.min(at ?? Infinity, readings.length - 1);
  const selected = readings[index];
  if (!selected) return <ChartCard title={props.label} className={props.className}>{common.none}</ChartCard>;
  const format = (n: number) => `${num(n, 2)} ${unit}`;
  const tracks = [
    { label: primary, values: readings.map(r => r.current), color: chartColor(0) },
    { label: say.prior, values: readings.map(r => r.prior), color: chartColor(2) },
    { label: secondary, values: readings.map(r => r.secondary), color: chartColor(1) },
  ];
  const scale = chartScale([target, ...tracks.flatMap(track => track.values)]);
  const read = (i: number) => [time(readings[i].at), ...tracks.map(track => `${track.label}: ${format(track.values[i])}`), `${say.goal}: ${format(target)}`].join(", ");
  return (
    <ChartCard title={props.label} className={props.className} note={primary} figure={format(selected.current)}
      caption={[time(selected.at), selected.current > target && say.above].filter(Boolean).join(" · ")}
      legend={<ChartKey items={[
        ...tracks.map(track => ({ label: track.label, color: track.color, value: format(track.values[index]) })),
        { label: say.goal, color: "var(--ink)", mark: "dash", value: format(target) },
      ]} />}>
      <Plot tickSpacing={96} label={props.label} labels={readings.map(r => time(r.at))} scale={scale} format={n => num(n, 2)} read={read} at={at} onAt={pick}>
        {({ x, y, width }) => (
          <g className="chart-wipe" fill="none">
            <path d={`M0 ${y(target)}H${width}`} stroke="var(--ink)" strokeDasharray="4 5" />
            {tracks.map(({ values, color }) => (
              <g key={color} stroke={color}>
                {linePaths(values, x, y).map((path, i) => <path key={i} d={path} strokeWidth={2} />)}
                <circle cx={x(index)} cy={y(values[index])} r={4} strokeWidth={2} fill="var(--card)" />
              </g>
            ))}
          </g>
        )}
      </Plot>
    </ChartCard>
  );
}
