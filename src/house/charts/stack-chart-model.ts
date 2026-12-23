import { chartColor, stack } from "./chart-math";
import { positive } from "./share-model";

export interface StackSeries {
  id: string;
  label: string;
  values: readonly number[];
}

/** The first series is the accent and sits on top. Hiding it does not recolour its peers. */
export function stackLayers(series: readonly StackSeries[], count: number, hidden: string[]) {
  const muted = series.every(item => hidden.includes(item.id)) ? [] : hidden;
  const rows = series.map((item, index) => {
    const values = Array.from({ length: count }, (_, i) => positive(item.values[i] ?? 0));
    return { ...item, values, color: chartColor(index), visible: !muted.includes(item.id), sum: values.reduce((a, b) => a + b, 0) };
  });
  const visible = rows.filter(row => row.visible);
  const layers = stack(visible.map(row => row.values).reverse()).reverse();
  const totals = layers[0]?.map(point => point.to) ?? [];
  const sum = totals.reduce((a, b) => a + b, 0);
  return { rows, visible, layers, totals, sum, muted };
}
