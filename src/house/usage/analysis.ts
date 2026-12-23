export interface RespondentStep {
  id: string;
  label: string;
  condition?: string;
  freeText?: boolean;
  options: readonly { value: string; label: string; next?: string }[];
}

/** Only the path reachable from the first question contributes answers. */
export function trace(steps: readonly RespondentStep[], answers: Record<string, string>) {
  const path: RespondentStep[] = [];
  const active = new Map<string, string>();
  let id: string | undefined = steps[0]?.id;
  while (id !== undefined) {
    const step = steps.find((item) => item.id === id);
    if (!step || active.has(id)) return { path, active, invalid: true };
    path.push(step);
    if (step.freeText) {
      const answer = answers[step.id];
      if (typeof answer === "string" && answer.trim()) active.set(id, answer);
      break;
    }
    const option = step.options.find((item) => item.value === answers[step.id]);
    if (!option) break;
    active.set(id, option.value);
    id = option.next;
  }
  return { path, active, invalid: false };
}

/** Integer apportionment by largest remainder; input order settles ties. */
export function apportion(total: number, weights: readonly number[]) {
  const sum = weights.reduce((n, weight) => n + weight, 0);
  const exact = weights.map((weight) => (sum ? (total * weight) / sum : total / weights.length));
  const counts = exact.map(Math.floor);
  const extra = total - counts.reduce((n, count) => n + count, 0);
  exact
    .map((value, i) => ({ i, fraction: value - counts[i] }))
    .sort((a, b) => b.fraction - a.fraction)
    .slice(0, extra)
    .forEach(({ i }) => counts[i]++);
  return counts;
}

export function distribute(shares: number[], locked: number, index = -1, value = 0) {
  const available = 100 - (shares[locked] ?? 0);
  const open = shares.filter((_, i) => i !== locked && i !== index);
  const chosen = index < 0 ? 0 : Math.min(available, Math.max(0, Math.round(value)));
  const rest = apportion(available - chosen, index < 0 ? open.map(() => 1) : open);
  if (!open.length) return shares;
  let j = 0;
  return shares.map((share, i) => (i === locked ? share : i === index ? chosen : rest[j++]));
}

/** Nonnegative observations, integer widths. Keep a bounded overflow bin. */
export function histogram(values: readonly number[], width: number) {
  if (!Number.isSafeInteger(width) || width < 1) return [];
  const bins: number[][] = [];
  for (const value of values) {
    if (!Number.isFinite(value) || value < 0) continue;
    const index = Math.min(99, Math.floor(value / width));
    while (bins.length <= index) bins.push([]);
    bins[index].push(value);
  }
  return bins;
}

export interface CohortMember {
  name: string;
  plan: string;
  /** ISO joining date, or start of the joining week for weekly data. */
  joined: string;
  returned: readonly number[];
}

export function cohorts(members: readonly CohortMember[], plan: string, monthly = false) {
  const groups = new Map<string, CohortMember[]>();
  for (const member of members) {
    if (plan && member.plan !== plan) continue;
    const key = monthly ? `${member.joined.slice(0, 7)}-01` : member.joined;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(member);
  }
  return [...groups].sort(([a], [b]) => a.localeCompare(b));
}

export function ratio(count: number, base: number) {
  return base > 0 ? count / base : null;
}

export function forecast(spent: number, elapsed: number, days: number) {
  return elapsed > 0 && days >= elapsed ? Math.round((spent * days) / elapsed) : null;
}

export function regressed(current: number, prior: number, lower = false) {
  return lower ? current > prior : current < prior;
}
