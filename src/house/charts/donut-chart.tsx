import { words } from "@/house/locale";
import { RingFigure, ShareCard } from "./share-card";
import { shares, type ShareProps } from "./share-model";

export type DonutChartProps = ShareProps;

export function DonutChart({ items, format, ...card }: DonutChartProps) {
  const { rows, total } = shares(items, format);
  const split = rows.filter(row => row.fraction > 0).length > 1;
  const text = words.work.charts;
  return (
    <ShareCard {...card} layout="circle" total={format(total)} rows={rows}>
      {active => (
        <>
          <svg className="chart-wipe size-full -rotate-90" viewBox="0 0 208 208" fill="none" strokeWidth={30}>
            {!total && <circle cx={104} cy={104} r={88} stroke="var(--chart-rule)" />}
            {rows.map(({ fraction, start, color }, index) => {
              const gap = split ? Math.min(fraction * 0.15, 0.004) : 0;
              return fraction > 0 && (
                <circle key={index} data-share={index} cx={104} cy={104} r={88} pathLength={1}
                  stroke={color} strokeDasharray={`${fraction - gap} 1`} strokeDashoffset={-start - gap / 2}
                  opacity={active === null || active === index ? 1 : 0.4} />
              );
            })}
          </svg>
          <RingFigure figure={active === null ? format(total) : rows[active]!.percent} caption={active === null ? text.shareTotal : text.sharePart} />
        </>
      )}
    </ShareCard>
  );
}
