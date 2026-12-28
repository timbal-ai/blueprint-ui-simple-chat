import { dayMonth, num, today as todayIso } from "@/house/format";
import { Meter } from "@/house/figures/marks";
import { Truncated } from "@/house/layout/truncated";
import { words } from "@/house/locale";
import { StatusBadge } from "@/house/state/status-badge";
import { cn } from "@/lib/utils";
import { Avatar } from "@/stacks/ui/avatar";
import { Checkbox } from "@/stacks/ui/checkbox";

import { checklistProgress, type ChecklistPhase, type ChecklistTask } from "./checklist-model";

export type { ChecklistPhase, ChecklistTask } from "./checklist-model";

export interface ChecklistProps {
  /** Whose process, for assistive tech: "Onboarding of Jon Etxeberria". */
  label: string;
  phases: ChecklistPhase[];
  tasks: ChecklistTask[];
  /** Ticks or unticks a task; the page writes it and offers Undo. Without it the list only reads. */
  onToggle?: (task: ChecklistTask, done: boolean) => void;
  /** YYYY-MM-DD the due dates count from. */
  today?: string;
  className?: string;
}

/**
 * A process a record goes through, phase by phase: a joiner's first weeks,
 * a leaver's last day, a vehicle's handover, a month's close. One line over
 * it says how far it has come; each phase its count; each task its owner and
 * its due day, and only a late one says so in its tone. A done task stays,
 * quieter, ticked. Ticking is the page's write (`onToggle`), with Undo.
 *
 * It has no card of its own: a section of a record's page, reached
 * from the board of joiners and leavers.
 *
 * @avoid A task's own subtasks with assignees picked inline: that is
 *   `subtask-list`. An inspection with pass and fail per item:
 *   `inspection-checklist`.
 */
export function Checklist({ label, phases, tasks, onToggle, today = todayIso(), className }: ChecklistProps) {
  const progress = checklistProgress(tasks, phases, today);
  return (
    <div aria-label={label} role="group" className={cn("flex min-w-0 flex-col gap-5", className)}>
      <div className="flex items-center gap-3">
        <Meter value={progress.all.total ? progress.all.done / progress.all.total : 0} className="w-auto min-w-0 flex-1" />
        <span className="shrink-0 text-xs text-ink-secondary tabular-nums">{words.checklist.of(num(progress.all.done), num(progress.all.total))}</span>
      </div>
      {progress.phases.map((group) => (
        <section key={group.phase.id === null ? "other" : `phase-${group.phase.id}`} aria-label={group.phase.label} className="flex min-w-0 flex-col gap-1">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-sm font-medium text-ink">{group.phase.label}</h3>
            <span className="shrink-0 text-xs text-ink-tertiary tabular-nums">{words.checklist.of(num(group.done), num(group.total))}</span>
          </div>
          <ul className="-mx-2 flex min-w-0 flex-col">
            {group.tasks.map((task) => {
              const late = progress.late(task);
              const due = task.due ? (late ? words.checklist.late(dayMonth(task.due)) : words.checklist.due(dayMonth(task.due))) : undefined;
              return (
                <li key={task.id} className="flex min-w-0 items-start gap-3 rounded-lg px-2 py-2">
                  <Checkbox
                    size="sm"
                    checked={Boolean(task.done)}
                    disabled={!onToggle}
                    onCheckedChange={(next) => onToggle?.(task, next)}
                    aria-label={task.title}
                    className="mt-0.5"
                  />
                  <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-1">
                    <span className="flex min-w-0 flex-1 basis-48 flex-col">
                      <span className={cn("text-sm wrap-anywhere", task.done ? "text-ink-tertiary line-through" : "text-ink")}>{task.title}</span>
                      {task.detail ? <span className="text-xs wrap-anywhere text-ink-tertiary">{task.detail}</span> : null}
                    </span>
                    <span className="flex max-w-full min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                      {task.owner ? (
                        <span className={cn("flex min-w-0 items-center gap-1.5 text-xs", task.done ? "text-ink-tertiary" : "text-ink-secondary")}>
                          <Avatar name={task.owner} size="xs" />
                          <Truncated text={task.owner} className="max-w-36" />
                        </span>
                      ) : null}
                      {late ? <StatusBadge tone="danger">{due}</StatusBadge> : due && !task.done ? <span className="text-xs text-ink-tertiary tabular-nums">{due}</span> : null}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
