import type { ChecklistPhase, ChecklistTask } from "@/house/record/checklist-model";

export const TODAY = "2026-12-21";

export const PHASES: ChecklistPhase[] = [
  { id: "before", label: "Before the first day" },
  { id: "first", label: "First day" },
  { id: "week", label: "First week" },
];

/** A maintenance technician joining the north depot on 4 January. */
export const TASKS: ChecklistTask[] = [
  { id: "contract", phase: "before", title: "Contract signed", owner: "Ana Ruiz", due: "2026-12-15", done: true },
  { id: "medical", phase: "before", title: "Occupational health check booked", owner: "Ana Ruiz", due: "2026-12-18" },
  { id: "ppe", phase: "before", title: "Protective equipment ordered", detail: "Boots size 43, thermal jacket L", owner: "Luis Mora", due: "2026-12-28", done: true },
  { id: "badge", phase: "before", title: "Site badge and locker", owner: "Luis Mora", due: "2027-01-02" },
  { id: "welcome", phase: "first", title: "Welcome and safety walk", owner: "Luis Mora", due: "2027-01-04" },
  { id: "rota", phase: "first", title: "Added to the early rota", owner: "Ana Ruiz", due: "2027-01-04" },
  { id: "buddy", phase: "week", title: "Shadow a senior technician", detail: "Three call-outs with Iker Sala", owner: "Iker Sala", due: "2027-01-08" },
  { id: "forklift", phase: "week", title: "Forklift licence checked", owner: "Ana Ruiz", due: "2027-01-08" },
];
