import { defineStates } from "@/house/state/define";

/**
 * Every state the product says, once: its word and its tone. A badge, a
 * tile and a filter read them from here (`<StatusBadge state="waiting" />`),
 * so a screen never picks a colour. Replace these with the product's own.
 */
export const STATES = defineStates({
  draft: { label: "Draft", tone: "neutral", progress: "none" },
  open: { label: "Open", tone: "info" },
  waiting: { label: "Waiting", tone: "warning", hint: "A person has to act" },
  late: { label: "Late", tone: "danger", hint: "Past its due date" },
  done: { label: "Done", tone: "success" },
});

export type StateId = keyof typeof STATES;
