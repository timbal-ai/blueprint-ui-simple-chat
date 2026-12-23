import type { RunCardStep } from "@/house/conversation/run-card";

export type RunState = "running" | "done" | "failed";
export interface PlannedStep {
  key: string;
  label: string;
}
export interface StepUpdate {
  state: RunState;
  label?: string;
  detail?: string | null;
}

/** Keep plan order even when updates arrive out of order. Never count an unreported step as completed. */
export function runSteps(plan: readonly PlannedStep[], seen: Readonly<Record<string, StepUpdate | undefined>>, state: RunState): RunCardStep[] {
  return plan.map(({ key, label }) => {
    const update = Object.hasOwn(seen, key) ? seen[key] : undefined;
    let status: RunCardStep["status"] = update?.state ?? "pending";
    if (state === "failed" && status === "running") status = "failed";
    if (state !== "running" && (status === "pending" || status === "running")) status = "stopped";
    return { id: key, label: update?.label ?? label, detail: update?.detail ?? undefined, status };
  });
}
