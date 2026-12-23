import { Nodes } from "@/house/icons";
import { runSteps, type PlannedStep, type RunState, type StepUpdate } from "@/house/live/agent-steps-model";
import { RunCard } from "@/house/conversation/run-card";

export type { PlannedStep, StepUpdate } from "@/house/live/agent-steps-model";

export interface AgentStepsProps {
  agent: string;
  title: string;
  plan: readonly PlannedStep[];
  /** The latest known update for each step, keyed by the plan. */
  seen: Readonly<Record<string, StepUpdate | undefined>>;
  state: RunState;
}

/** Read-only progress of a task on a page. The assistant's own runs stay in its thread. */
export function AgentSteps({ agent, title, plan, seen, state }: AgentStepsProps) {
  if (!plan.length) return null;
  // A read-only plan has no footer actions or times. Keep its live announcement.
  return (
    <RunCard
      className="max-w-none! [&>div:has(>[role=status])]:sr-only"
      overline={agent}
      title={title}
      icon={<Nodes aria-hidden className="size-4" />}
      steps={runSteps(plan, seen, state)}
      status={state}
      progress="completed"
      defaultOpen
    />
  );
}
