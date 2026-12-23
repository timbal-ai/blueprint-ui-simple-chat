export interface RegionTile {
  code: string;
  label: string;
  row: number;
  column: number;
  value: number;
}

export function tileScale(tiles: readonly RegionTile[]) {
  const values = tiles.map(tile => tile.value);
  const low = Math.min(...values);
  const high = Math.max(...values);
  return {
    columns: Math.max(1, ...tiles.map(tile => tile.column)),
    peak: values.indexOf(high),
    low: tiles.length ? low : null,
    high: tiles.length ? high : null,
    strength: (value: number) => high === low ? 0.5 : (value - low) / (high - low),
  };
}
