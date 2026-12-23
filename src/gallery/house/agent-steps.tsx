import { AgentSteps, type PlannedStep, type StepUpdate } from "@/house/live/agent-steps";

const plan: PlannedStep[] = [
  { key: "read", label: "Read the draft" },
  { key: "links", label: "Check links" },
  { key: "notes", label: "Prepare notes" },
];
const seen: Record<string, StepUpdate> = {
  read: { state: "done" },
  links: { state: "running", detail: "Checking references" },
};

/** A snapshot of a background task, independent of any conversation. */
export default function AgentStepsSample() {
  return (
    <div className="max-w-xl">
      <AgentSteps agent="Proofreader" title="Review draft" plan={plan} seen={seen} state="running" />
    </div>
  );
}
