import { addDays, today } from "@/house/format";
import type { ChecklistPhase, ChecklistTask } from "@/house/record/checklist-model";
import type { PipelineStage } from "@/house/list/pipeline-board";
import type { SelectOption } from "@/house/controls/select";

/** Someone joining a regional bus company, invented for the shelf's joiners screen. */
export interface Joiner {
  id: string;
  name: string;
  role: string;
  depot: string;
  starts: string;
  stage: "offer" | "before" | "first-week" | "settled";
  tasks: ChecklistTask[];
}

export const STAGES: PipelineStage[] = [
  { id: "offer", label: "Offer signed", tone: "gray" },
  { id: "before", label: "Before day one", tone: "gray" },
  { id: "first-week", label: "First week", tone: "gray" },
  { id: "settled", label: "Settled in", tone: "gray" },
];

export const JOINERS_PATH = "/gallery/screens/joiners";
export const joinerPath = (joiner: Pick<Joiner, "id">) => `${JOINERS_PATH}/${encodeURIComponent(joiner.id)}`;
export const lateSteps = (joiner: Joiner) => joiner.tasks.filter((task) => !task.done && task.due !== undefined && task.due < today());
export const lateOf = (joiner: Joiner) => lateSteps(joiner).length;

/** The joiners as the board shows them, narrowed to one garage or not: stage by stage, each stage in its own order. What previous and next walk. */
export const boardOrder = (joiners: Joiner[], depot: string | null) => {
  const shown = DEPOTS.some((item) => item.value === depot) ? joiners.filter((joiner) => joiner.depot === depot) : joiners;
  return STAGES.flatMap((stage) => shown.filter((joiner) => joiner.stage === stage.id));
};

export const DEPOTS: SelectOption[] = [
  { value: "east", label: "East garage" },
  { value: "river", label: "Riverside garage" },
];

export const PHASES: ChecklistPhase[] = [
  { id: "before", label: "Before the first day" },
  { id: "first", label: "First day" },
  { id: "week", label: "First week" },
];

const day = (offset: number) => addDays(today(), offset);

/** The same steps for every joiner, ticked as far as each one has come. */
function tasksFor(starts: number, done: number): ChecklistTask[] {
  const steps: Omit<ChecklistTask, "id">[] = [
    { phase: "before", title: "Contract signed", owner: "Wen Liu", due: day(starts - 14) },
    { phase: "before", title: "Driving licence and permit checked", owner: "Wen Liu", due: day(starts - 7) },
    { phase: "before", title: "Uniform ordered", owner: "Mo Adeyemi", due: day(starts - 5) },
    { phase: "first", title: "Depot induction and safety walk", owner: "Mo Adeyemi", due: day(starts) },
    { phase: "first", title: "Ticket machine training", owner: "Kasia Nowak", due: day(starts) },
    { phase: "week", title: "Route learning with a senior driver", owner: "Kasia Nowak", due: day(starts + 4), detail: "Three routes, out of service" },
    { phase: "week", title: "First week check-in", owner: "Wen Liu", due: day(starts + 5) },
  ];
  return steps.map((step, index) => ({ ...step, id: `t${index + 1}`, done: index < done }));
}

export const JOINERS: Joiner[] = [
  { id: "j1", name: "Tariq Hassan", role: "Bus driver", depot: "east", starts: day(14), stage: "offer", tasks: tasksFor(14, 1) },
  { id: "j2", name: "Ingrid Solberg", role: "Bus driver", depot: "river", starts: day(5), stage: "before", tasks: tasksFor(5, 1) },
  { id: "j3", name: "Paulo Mendes", role: "Workshop mechanic", depot: "east", starts: day(3), stage: "before", tasks: tasksFor(3, 3) },
  { id: "j4", name: "Ana Vukić", role: "Bus driver", depot: "east", starts: day(-2), stage: "first-week", tasks: tasksFor(-2, 5) },
  { id: "j5", name: "Leon Fischer", role: "Cleaner, night", depot: "river", starts: day(-4), stage: "first-week", tasks: tasksFor(-4, 4) },
  { id: "j6", name: "Mei Ota", role: "Bus driver", depot: "river", starts: day(-20), stage: "settled", tasks: tasksFor(-20, 7) },
];
