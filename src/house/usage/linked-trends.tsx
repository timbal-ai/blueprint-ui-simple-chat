import { ChartCard } from "@/house/charts/chart-card";
import { ChartWash } from "@/house/charts/chart-fill";
import { useId, useState } from "react";
import { num, time, dateTime } from "@/house/format";
import { words } from "@/house/locale";
import { ChartKey } from "@/house/charts/chart-card";
import { chartColor, chartScale, linePaths } from "@/house/charts/chart-math";
import { cn } from "@/lib/utils";
import { Plot, TipRow } from "@/house/charts/plot";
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
  const wash = useId();
  const index = Math.min(at ?? Infinity, readings.length - 1);
  const selected = readings[index];
  if (!selected)
    return (
      <ChartCard title={props.label} className={props.className}>
        {common.none}
      </ChartCard>
    );
  const format = (n: number) => `${num(n, 2)} ${unit}`;
  const tracks = [
    { label: primary, values: readings.map((r) => r.current), color: chartColor(0) },
    { label: say.prior, values: readings.map((r) => r.prior), color: chartColor(2) },
    { label: secondary, values: readings.map((r) => r.secondary), color: chartColor(1) },
  ];

  const read = (i: number) => [time(readings[i].at), ...tracks.map((t) => `${t.label}: ${format(t.values[i])}`)].join(", ");
  return (
    <ChartCard
      title={props.label}
      className={cn("max-sm:[&_.truncate]:whitespace-normal", props.className)}
      note={`${dateTime(readings[0].at)} – ${dateTime(readings.at(-1)!.at)}`}
      actions={<span className="text-xs">{time(selected.at)}</span>}
    >
      {[tracks.slice(0, 2), tracks.slice(2)].map((group, j) => {
        const scale = chartScale([...group.flatMap((t) => t.values), ...(j ? [] : [target])], { zero: !!j });
        return (
          <div key={j} className="mb-2">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <p>
                <span className="text-2xl font-medium tabular-nums">{num(group[0].values[index], 2)}</span>{" "}
                <span className="text-body text-ink-secondary">{unit}</span>
              </p>
              <ChartKey
                className="text-xs"
                items={[
                  ...group.map((t, i) => ({ label: t.label, color: t.color, value: i ? format(t.values[index]) : undefined })),
                  ...(!j ? [{ label: say.goal, color: "var(--ink)", mark: "dash" as const, value: format(target) }] : []),
                ]}
              />
            </div>
            <Plot
              height={108}
              tickSpacing={96}
              label={group[0].label}
              labels={readings.map((r) => time(r.at))}
              scale={scale}
              format={format}
              tip={(i) => (
                <>
                  <p>{time(readings[i].at)}</p>
                  {group.map((t) => (
                    <TipRow key={t.label} color={t.color} label={t.label} value={format(t.values[i])} />
                  ))}
                </>
              )}
              read={read}
              at={at}
              onAt={pick}
            >
              {({ x, y, width, height }) => (
                <g className="chart-wipe" fill="none">
                  <defs>
                    <ChartWash id={`${wash}-${j}`} color={group[0].color} />
                  </defs>
                  {!j && <path d={`M0 ${y(target)}H${width}`} stroke="var(--ink)" strokeDasharray="4 4" />}
                  {group.map(({ values, color }, k) => (
                    <g key={color}>
                      {linePaths(values, x, y).map((d) => (
                        <g key={d}>
                          {!k && <path d={`${d}V${height}H0Z`} fill={`url(#${wash}-${j})`} />}
                          <path d={d} stroke={color} strokeWidth={k ? 1.5 : 2} strokeDasharray={k ? "2 3" : undefined} />
                        </g>
                      ))}
                      <circle cx={x(index)} cy={y(values[index])} r={4} stroke={color} strokeWidth={2} fill="var(--card)" />
                    </g>
                  ))}
                </g>
              )}
            </Plot>
          </div>
        );
      })}
      {selected.current > target && <p className="text-xs">{say.above}</p>}
    </ChartCard>
  );
}
