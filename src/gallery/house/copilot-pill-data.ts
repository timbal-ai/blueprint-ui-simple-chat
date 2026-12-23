import type { CopilotStatus } from "@/house/agent/copilot-status";

export interface PillSample {
  id: string;
  /** What the state is, in one line. */
  caption: string;
  status: CopilotStatus;
}

/**
 * The copilot's way in, in every state a run behind the closed panel can put
 * it in, written by hand: no runtime, no run, and buttons that do nothing.
 * The tool names are read aloud when the product has no label for them
 * (`config.copilot.toolLabels`).
 */
export const PILL_SAMPLES: PillSample[] = [
  { id: "idle", caption: "At rest: nothing running, or the panel is open", status: { kind: "idle" } },
  { id: "working", caption: "Working, with nothing it can name yet", status: { kind: "working", tool: null, writing: false } },
  { id: "working-tool", caption: "Working, in one of its tools", status: { kind: "working", tool: "find_free_slots", writing: false } },
  { id: "working-long", caption: "Working, in a tool with a long name: cut, the pill keeps its size", status: { kind: "working", tool: "search_every_supplier_contract_for_renewal_terms", writing: false } },
  { id: "working-writing", caption: "Working, writing the answer", status: { kind: "working", tool: null, writing: true } },
  { id: "waiting-approval", caption: "Stopped to ask for an approval", status: { kind: "waiting", ask: "approval" } },
  { id: "waiting-answer", caption: "Stopped to ask a question", status: { kind: "waiting", ask: "answer" } },
  { id: "done", caption: "Finished behind the closed panel, not seen yet", status: { kind: "done" } },
  { id: "failed", caption: "Failed behind the closed panel, not seen yet", status: { kind: "failed" } },
];
