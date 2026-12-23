import { useState } from "react";
import { WorkflowStudio, type Step } from "@/house/assistant/workflow-studio";
import type { RunState } from "@/house/live/agent-steps-model";

const available: Step[] = [
  { id: "new", label: "Read ticket", tools: [] },
  { id: "route", label: "Triage", options: [{ id: "stock", label: "Check stock" }, { id: "order", label: "Read order" }], tools: ["order"] },
  { id: "draft", label: "Draft reply", options: [{ id: "kb", label: "Search handbook" }], tools: ["kb"] },
  { id: "assign", label: "Assign owner", tools: [] },
];

export default function WorkflowSample() {
  const [steps, setSteps] = useState<readonly Step[]>(available.slice(0, 3));
  const [progress, setProgress] = useState(new Map<string, RunState>());
  return <WorkflowStudio className="mx-auto w-full max-w-3xl" label="Ticket routing" available={available} steps={steps} progress={progress}
    onChange={(next) => { setSteps(next); setProgress(new Map()); }}
    onRun={(sequence) => {
      const path = new Map<string, RunState>([[sequence[0].id, "running"]]);
      setProgress(new Map(path));
      sequence.forEach((step, i) => window.setTimeout(() => {
        path.set(step.id, "done");
        if (sequence[i + 1]) path.set(sequence[i + 1].id, "running");
        setProgress(new Map(path));
      }, (i + 1) * 900));
    }} />;
}
