export interface Station {
  label: string;
  rate: number;
  target: number;
  /** Units waiting after this station. */
  buffer?: number;
  failure?: string;
}

/** All rates use the same units of final output per interval. */
export function lineSummary(stations: readonly Station[]) {
  const slowest = stations.reduce((index, station, i) =>
    index < 0 || station.rate < stations[index].rate ? i : index, -1);
  return {
    bottleneck: stations.length > 1 && stations.some(s => s.rate > stations[slowest].rate) ? slowest : null,
    ceiling: Math.max(1, ...stations.flatMap(s => [s.rate, s.target])),
    output: stations.at(-1)?.rate,
  };
}
