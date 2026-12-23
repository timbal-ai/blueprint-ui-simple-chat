export interface Allocation {
  label: string;
  team: string;
  tokens: number;
  limit: number;
  /** Spend per model id in minor units. */
  charges: Record<string, number>;
}
export interface UsageModel {
  id: string;
  label: string;
  description: string;
  used: number;
  allowance: number;
}
export interface Reply {
  model: string;
  answer: string;
  tokens: number;
  elapsedMs: number;
  /** Cost in millionths of one major currency unit. */
  micros: number;
}
export function groupAllowances(rows: readonly Allocation[], teams: boolean) {
  const groups = new Map<string, { label: string; used: number; limit: number }>();
  for (const row of rows) {
    const label = teams ? row.team : `${row.label} · ${row.team}`;
    const group = groups.get(label) ?? { label, used: 0, limit: 0 };
    group.used += row.tokens;
    group.limit += row.limit;
    groups.set(label, group);
  }
  return [...groups.values()];
}
export function usageCharges(rows: readonly Allocation[], models: readonly UsageModel[]) {
  const agents = rows.map((row) => ({ label: row.label, values: models.map((model) => row.charges[model.id] ?? 0) }));
  const byModel = models.map((model, i) => ({ label: model.label, values: agents.map((a) => a.values[i]) }));
  const totals = byModel.map((m) => m.values.reduce((a, b) => a + b, 0));
  return { agents, byModel, totals, total: totals.reduce((a, b) => a + b, 0) };
}
