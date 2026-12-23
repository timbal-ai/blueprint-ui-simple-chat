import { words } from "@/house/locale";
import { goalProgress, type Goal } from "./goal-rings-model";
import { RingFigure, ShareCard } from "./share-card";
import type { ShareProps } from "./share-model";

export interface GoalRingsProps extends Omit<ShareProps, "items" | "format"> {
  /** Two to five, outside in. */
  goals: readonly Goal[];
}

export function GoalRings({ goals, ...card }: GoalRingsProps) {
  const { rows, average } = goalProgress(goals);
  const step = 46 / Math.max(2, rows.length);
  const text = words.work.charts;
  return (
    <ShareCard {...card} layout="circle" rows={rows} total={average} summaryLabel={text.goalAverage}>
      {active => (
        <>
          <svg className="chart-wipe size-full -rotate-90" viewBox="0 0 208 208" fill="none" strokeWidth={step * 0.78}>
            {rows.map(({ progress, color }, index) => {
              const radius = 104 - (index + 0.5) * step;
              return (
                <g key={index} data-share={index} opacity={active === null || active === index ? 1 : 0.4}>
                  <circle cx={104} cy={104} r={radius} stroke="var(--chart-rule)" />
                  {progress > 0 && <circle cx={104} cy={104} r={radius} pathLength={1} stroke={color}
                    strokeLinecap="round" strokeDasharray={`${progress} 1`} />}
                </g>
              );
            })}
          </svg>
          <RingFigure figure={active === null ? average : rows[active]!.percent} caption={active === null ? text.goalAverage : text.goalProgress} />
        </>
      )}
    </ShareCard>
  );
}
