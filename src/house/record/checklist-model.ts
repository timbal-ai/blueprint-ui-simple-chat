import { words } from "@/house/locale";

/** One task of a process a record goes through: a joiner's first week, a leaver's last day, a van's handover. */
export interface ChecklistTask {
  id: string;
  title: string;
  /** The phase it belongs to, by `ChecklistPhase.id`. */
  phase: string;
  /** Who does it, by name. */
  owner?: string;
  /** YYYY-MM-DD: past it and not done, the task says it is late. */
  due?: string;
  done?: boolean;
  /** One quiet line: what it takes, where it is done. */
  detail?: string;
}

export interface ChecklistPhase {
  id: string;
  /** "Before the first day", "On the last day". */
  label: string;
}

/** How far each phase and the whole process have come. */
export function checklistProgress(tasks: ChecklistTask[], phases: ChecklistPhase[], today: string) {
  const late = (task: ChecklistTask) => !task.done && Boolean(task.due && task.due < today);
  const of = (list: ChecklistTask[]) => ({ done: list.filter((task) => task.done).length, total: list.length, late: list.filter(late).length });
  const byPhase = new Map(phases.map((phase) => [phase.id, { phase, tasks: [] as ChecklistTask[] }]));
  const other = { phase: { id: null, label: words.checklist.other }, tasks: [] as ChecklistTask[] };
  for (const task of tasks) (byPhase.get(task.phase) ?? other).tasks.push(task);
  return {
    all: of(tasks),
    phases: [...byPhase.values(), other].filter((group) => group.tasks.length > 0).map((group) => ({ ...group, ...of(group.tasks) })),
    late,
  };
}
