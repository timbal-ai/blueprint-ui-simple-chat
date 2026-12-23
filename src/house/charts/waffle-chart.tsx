import { pct } from "@/house/format";
import { ShareCard } from "./share-card";
import { shares, type ShareProps } from "./share-model";

export type WaffleChartProps = ShareProps;

export function WaffleChart({ items, format, ...card }: WaffleChartProps) {
  const { rows, total } = shares(items, format);
  const key = rows.map(row => ({ ...row, percent: pct(row.cells / 100) }));
  const cells = rows.flatMap(({ cells }, index) => Array<number>(cells).fill(index));
  return (
    <ShareCard {...card} layout="grid" rows={key} total={format(total)}>
      {active => (
        <svg viewBox="0 0 200 200" className="chart-wipe size-full">
          {Array.from({ length: 100 }, (_, index) => {
            const owner = cells[index];
            return (
              <rect key={index} data-share={owner} x={1 + index % 10 * 20} y={1 + Math.floor(index / 10) * 20}
                width={18} height={18} rx={4} fill={owner === undefined ? "var(--chart-rule)" : rows[owner]!.color}
                opacity={active === null || active === owner ? 1 : 0.4} />
            );
          })}
        </svg>
      )}
    </ShareCard>
  );
}
