import { num } from "@/house/format";
import { words } from "@/house/locale";
import { ChartCard } from "./chart-card";
import { chartColor } from "./chart-math";
import { tileScale, type RegionTile } from "./tile-map-model";
import { useStateMarks } from "./use-mark-reader";

export type { RegionTile } from "./tile-map-model";
export interface TileMapProps {
  title: string;
  note?: string;
  /** Unique cells in a one-based grid. */
  tiles: readonly RegionTile[];
  format?: (value: number) => string;
}

export function TileMap({ title, note, tiles, format = num }: TileMapProps) {
  const t = words.work.charts;
  const { columns, peak, low, high, strength } = tileScale(tiles);
  const { reader, mark, at } = useStateMarks(title, tiles.length, i => `${tiles[i].label}: ${format(tiles[i].value)}`, Math.max(0, peak));
  const current = tiles[at ?? peak];
  const fill = (ratio: number) => `color-mix(in srgb, ${chartColor(0)} ${8 + 46 * ratio}%, var(--card))`;
  return (
    <ChartCard title={title} note={note}
      figure={current ? format(current.value) : t.missing}
      caption={current && <span className="whitespace-normal wrap-anywhere">{at === null ? `${t.tilePeak} · ${current.label}` : current.label}</span>}
      legend={low !== null && high !== null && low !== high && (
        <div className="flex items-center justify-center gap-2 text-xs text-ink-secondary tabular-nums">
          {format(low)}
          <div className="flex gap-0.5">{[0, .25, .5, .75, 1].map(n => <i key={n} className="h-2 w-5 rounded-xs" style={{ background: fill(n) }} />)}</div>
          {format(high)}
        </div>
      )}>
      {current && <div {...reader} className="chart-reader chart-wipe mx-auto grid touch-pan-y gap-1 rounded-lg tabular-nums @md:gap-2"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, maxWidth: columns * 76 }}>
        {tiles.map((tile, i) => {
          const item = mark(i);
          return (
            <div key={tile.code} {...item} className="chart-fade @container flex aspect-square flex-col items-center justify-center rounded-md text-xs @md:rounded-xl"
              style={{ ...item.style, gridRow: tile.row, gridColumn: tile.column, background: fill(strength(tile.value)),
                outline: at === i ? `2px solid ${chartColor(0)}` : undefined }}>
              <span className="font-medium" style={{ fontSize: `min(var(--text-body), ${Math.min(38, 135 / tile.code.length)}cqi)` }}>{tile.code}</span>
              <span className="hidden @min-[50px]:block" style={{ fontSize: `min(var(--text-xs), ${115 / Math.max(1, format(tile.value).length)}cqi)` }}>{format(tile.value)}</span>
            </div>
          );
        })}
      </div>}
    </ChartCard>
  );
}
