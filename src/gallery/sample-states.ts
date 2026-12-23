import { STATES } from "@/app/states";
import { defineStates, type StateDef } from "@/house/state/define";

/**
 * The shelf's own states. The samples are typed against these, not against
 * the product's (`src/app/states.ts`), so a product replaces its states and
 * the shelf still builds. Where the product names the same key, a badge wears
 * the product's word and tone; where it does not, the badge writes the key in
 * grey (`StatusBadge`).
 */
export const RECORD_STATES = defineStates({
  draft: { label: "Draft", tone: "neutral", progress: "none" },
  open: { label: "Open", tone: "info" },
  waiting: { label: "Waiting", tone: "warning" },
  late: { label: "Late", tone: "danger" },
  done: { label: "Done", tone: "success" },
  unsigned: { label: "Unsigned", tone: "warning" },
  toCheck: { label: "To check", tone: "warning" },
  checked: { label: "Checked", tone: "success" },
  expired: { label: "Expired", tone: "danger" },
  paid: { label: "Paid", tone: "success" },
  available: { label: "Available", tone: "success" },
  hired: { label: "On hire", tone: "info" },
  service: { label: "In the workshop", tone: "warning" },
  review: { label: "To review", tone: "warning" },
  sent: { label: "Sent", tone: "success" },
});

/** The ordered subset counted by the jobs and purchase samples. */
export const SAMPLE_STATES = ["draft", "open", "waiting", "late", "done"] as const satisfies readonly (keyof typeof RECORD_STATES)[];
export type SampleState = (typeof SAMPLE_STATES)[number];

const product: Partial<Record<string, StateDef>> = STATES;
const sampleState = (state: SampleState) => product[state] ?? RECORD_STATES[state];
export const sampleStateLabel = (state: SampleState) => sampleState(state).label;
export const sampleStateTone = (state: SampleState) => sampleState(state).tone;
export const sampleStateHint = (state: SampleState) => sampleState(state).hint;
export const sampleStateProgress = (state: SampleState) => sampleState(state).progress;
