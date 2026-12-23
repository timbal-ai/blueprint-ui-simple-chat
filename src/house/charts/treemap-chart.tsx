import { usePlotWidth } from "@/house/controls/line-plot";
import { ShareCard } from "./share-card";
import type { ShareProps } from "./share-model";
import { squarify, treeRows, type Branch } from "./treemap-chart-model";

export interface TreemapChartProps extends Omit<ShareProps, "items"> {
  items: readonly Branch[];
}

function Tiles({ rows, active }: { rows: ReturnType<typeof treeRows>["rows"]; active: number | null }) {
  const { frame, width } = usePlotWidth();
  const height = width < 420 ? 344 : 280;
  const roots = rows.filter(row => row.root);
  const picked = active === null ? null : rows[active];
  const draw = (tile: ReturnType<typeof squarify>[number]) => {
    const row = rows[tile.index]!;
    const children = row.root ? rows.filter(child => !child.root && child.group === row.group) : [];
    const named = tile.width >= 40 && tile.height >= (children.length ? 62 : 34);
    const header = named ? 30 : 0;
    const nested = squarify(children, tile.width - 8, tile.height - header - 8);
    // A nested tile already inherits its parent's opacity when another branch is picked.
    const lit = !picked || (row.root ? picked.group === row.group : picked.root || picked.group !== row.group || picked.index === row.index);
    const strength = row.root ? row.group === 0 ? 36 : 58 : 16;
    return (
      <g key={row.index} data-share={row.index} transform={`translate(${tile.x} ${tile.y})`} opacity={lit ? 1 : 0.4}>
        <rect x={1} y={1} width={Math.max(0, tile.width - 2)} height={Math.max(0, tile.height - 2)}
          rx={row.root ? 8 : 5} fill={`color-mix(in srgb, ${row.color} ${strength}%, var(--card))`} />
        {named && (
          <g ref={group => {
            if (!group) return;
            const [name, amount, share] = group.querySelectorAll("text");
            const room = tile.width - 20;
            group.style.visibility = name!.getComputedTextLength() <= room ? "visible" : "hidden";
            if (!amount || !share) return;
            amount.style.display = share.style.display = "";
            const start = children.length ? name!.getComputedTextLength() + 10 : 0;
            const end = start + amount.getComputedTextLength();
            amount.setAttribute("x", String(10 + start));
            share.setAttribute("x", String(10 + end));
            amount.style.display = end <= room ? "" : "none";
            share.style.display = end + share.getComputedTextLength() <= room ? "" : "none";
          }}>
            <text x={10} y={21} className="fill-current text-xs font-medium">{row.name}</text>
            {(children.length > 0 || tile.height >= 51) && (
              <>
                <text y={children.length ? 21 : 39} className="fill-current text-xs tabular-nums">{row.amount}</text>
                <text y={children.length ? 21 : 39} className="fill-current text-xs tabular-nums">{`\u00a0· ${row.percent}`}</text>
              </>
            )}
          </g>
        )}
        {nested.length > 0 && <g transform={`translate(4 ${header + 4})`}>{nested.map(draw)}</g>}
      </g>
    );
  };
  return (
    <div ref={frame} className="min-w-0">
      <svg width="100%" height={height} className="chart-wipe block">
        {squarify(roots, width, height).map(draw)}
      </svg>
    </div>
  );
}

export function TreemapChart({ items, format, ...card }: TreemapChartProps) {
  const { rows, total } = treeRows(items, format);
  return (
    <ShareCard {...card} rows={rows} layout="map" total={format(total)}>
      {active => total > 0 && <Tiles rows={rows} active={active} />}
    </ShareCard>
  );
}
