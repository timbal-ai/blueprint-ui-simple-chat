export interface HostLoad {
  zone?: string;
  role?: "storage" | "worker" | "edge";
  id: string;
  label: string;
  cpu: number;
  memory: number;
}
export interface RunStep {
  id: string;
  label: string;
  /** Seconds from the run's start. */
  start: number;
  duration: number;
  /** From the scheduler's dependency graph, not inferred from overlap. */
  critical: boolean;
}

export function busiest(hosts: readonly HostLoad[]) {
  return [...hosts].sort((a, b) => Math.max(b.cpu, b.memory) - Math.max(a.cpu, a.memory));
}

/** A projection lower than spend can't erase money already spent. */
export function bullet(amount: number, limit: number, projected = amount, ceiling = 0) {
  const forecast = Math.max(0, projected, amount);
  const max = Math.max(1, limit, forecast, ceiling);
  const position = (n: number) => `${(100 * Math.max(0, n)) / max}%`;
  return { forecast, excess: Math.max(0, forecast - limit), tick: position(limit), spent: position(amount), end: position(forecast) };
}

export function trace(steps: readonly RunStep[]) {
  const ordered = [...steps].sort((a, b) => a.start - b.start);
  const duration = steps.reduce((max, step) => Math.max(max, step.start + step.duration), 0);
  const longest = steps.reduce((max, step) => Math.max(max, step.duration), 0);
  return { ordered, duration, longest };
}
