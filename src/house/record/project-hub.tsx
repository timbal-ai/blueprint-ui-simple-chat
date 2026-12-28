import { Meter } from "@/house/figures/marks";
import { BlockHeader } from "@/house/layout/block-header";
import { StatusBadge } from "@/house/state/status-badge";
import { useState } from "react";
import { words } from "@/house/locale";
import { dayMonth, num } from "@/house/format";
import {
  KanbanBoard,
  type KanbanCard,
  type KanbanColumn,
} from "@/house/list/kanban-board";
import {
  Blank,
  PeoplePanel,
  CountTabs,
} from "@/house/list/people-parts";
import { filterCounts } from "@/house/list/people-model";
import { useAction } from "@/house/assistant/actions";
import { Button } from "@/stacks/ui/button";
import { Avatar } from "@/stacks/ui/avatar";
import { Checkbox } from "@/stacks/ui/checkbox";
import { Input } from "@/stacks/ui/input";
import { SortableList } from "@/stacks/ui/sortable-list";
import { Folder, Link, Plus } from "@/house/icons";
import { GlyphButton } from "@/house/controls/glyph-button";
import { PropertiesPanel } from "./properties-panel";
import { Discussion, type DiscussionProps } from "./discussion";
export interface WorkStep {
  id: string;
  name: string;
  done: boolean;
  owner: string;
}
export interface ProjectTask extends KanbanCard {
  team: string;
  steps: readonly WorkStep[];
}
export interface ProjectHubProps {
  /** Cards open the task page instead of selecting an editor. */
  rowHref?: (task: ProjectTask) => string;
  /** Open the new task route with its column and current team. */
  onNew?: (column: string, team: string) => void;
  /** The page names the project and holds the main create action. */
  page?: boolean;
  /** Restore the selected team on Back. */
  filters?: { team: string };
  /** Save the selected team in the address. */
  onFiltersChange?: (filters: { team: string }) => void;
  name: string;
  path: string;
  status: string;
  deadline: string;
  destination: string;
  people: readonly string[];
  online: readonly string[];
  tasks: readonly ProjectTask[];
  columns: readonly KanbanColumn[];
  initialTask?: string;
  create?: (title: string, column: string, team: string) => ProjectTask;
  /** Includes the changed task, except for a bulk sort or undoing creation. */
  onChange: (tasks: readonly ProjectTask[], changed?: ProjectTask) => void | Promise<void>;
  onShare: () => void | Promise<void>;
  discussion?: (task: ProjectTask) => DiscussionProps;
}
export function ProjectHub({
  rowHref, onNew, page, filters, onFiltersChange,
  name,
  path,
  status,
  deadline,
  destination,
  people,
  online,
  tasks,
  columns,
  initialTask,
  create,
  onChange,
  onShare,
  discussion,
}: ProjectHubProps) {
  const w = words.work.people,
    [ownTeam, filter] = useState(""),
    team = filters?.team ?? ownTeam,
    [id, pick] = useState<string | null>(initialTask ?? ""),
    [title, type] = useState(""),
    [column, add] = useState(""),
    [step, write] = useState(""),
    [addingStep, showEntry] = useState(false),
    { busy, run } = useAction();
  const shown = tasks.filter((t) => !team || t.team === team),
    task = shown.find((t) => t.id === id) ?? shown[0];
  const done = (t: ProjectTask) => t.steps.filter((s) => s.done).length;
  const start = onNew ? (column: string) => onNew(column, team) : create ? add : undefined;
  const update = (next: readonly ProjectTask[]) => onChange(next, next.find((t) => t.id === task.id));
  function save(next: ProjectTask[], then?: () => void, changedId: string | null = task?.id) {
    void run(
      async () => {
        await onChange(next, next.find((t) => t.id === changedId));
        then?.();
      },
      w.saved,
      () => onChange(tasks, tasks.find((t) => t.id === changedId)),
    );
  }
  function patch(values: Partial<ProjectTask>) {
    return tasks.map((t) => (t.id === task.id ? { ...t, ...values } : t));
  }
  return (
    <section className="people-work @container w-full min-w-0 space-y-4 text-body text-ink">
      <p className="text-xs text-ink-secondary">{path}</p>
      <BlockHeader
        mark={!page && <Folder />}
        title={page ? null : name}
        state={<StatusBadge progress="partial">{status}</StatusBadge>}
        line={
          <>
            {dayMonth(deadline)} ·{" "}
            {num(
              tasks.filter(
                (t) =>
                  columns.find((c) => c.id === t.column)?.status === "done",
              ).length,
            )}
            /{num(tasks.length)} {w.tasks} · {destination}
          </>
        }
        aside={
          <>
            <GlyphButton
              label={w.share}
              onClick={() => void run(onShare, w.copied)}
            >
              <Link />
            </GlyphButton>
            {!page && start && <Button
              leadingIcon={<Plus />}
              disabled={!columns.length}
              onClick={() => start(columns[0].id)}
            >
              {w.newTask}
            </Button>}
          </>
        }
      />
      {column && create && !onNew && !page && (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim()) return;
            const t = create(title.trim(), column, team);
            save([t, ...tasks], () => {
              pick(t.id);
              type("");
              add("");
            }, t.id);
          }}
        >
          <Input
            autoFocus
            aria-label={w.name}
            value={title}
            onValueChange={type}
          />
          <Button
            variant="outline"
            disabled={!title.trim() || busy}
            type="submit"
          >
            {w.add}
          </Button>
          <Button type="button" variant="ghost" onClick={() => add("")}>
            {w.cancel}
          </Button>
        </form>
      )}
      <CountTabs
        underline
        items={filterCounts(tasks, w.tasks, (t) => t.team)}
        value={team}
        change={(v) => {
          filter(v);
          onFiltersChange?.({ team: v });
          write("");
          showEntry(false);
        }}
      />
      <div className="grid items-start gap-4 @4xl:grid-cols-3">
        <div className="min-w-0 @4xl:col-span-2">
          <KanbanBoard
            className="project-work"
            compactFacts
            fill
            columnWidth={148}
            columns={columns}
            selectedId={rowHref ? undefined : task?.id}
            onSelectedChange={rowHref ? undefined : (v) => {
              if (v) pick(v);
              showEntry(false);
              write("");
            }}
            onAdd={page ? undefined : start}
            cards={shown.map((t) => ({
              ...t,
              href: rowHref ? rowHref(t) : t.href,
              progress: [done(t), t.steps.length],
            }))}
            onCardsChange={
              busy
                ? undefined
                : (cards, movedId) => {
                    const map = new Map(shown.map((t) => [t.id, t]));
                    let i = 0;
                    save(
                      tasks.map((t) => {
                        if (!map.has(t.id)) return t;
                        const c = cards[i++];
                        return { ...map.get(c.id)!, column: c.column };
                      }),
                      undefined,
                      movedId ?? null,
                    );
                  }
            }
          />
        </div>
        <div className="min-w-0 space-y-4">
          <PeoplePanel
            title={w.online}
            subtitle={`${num(online.length)}/${num(people.length)}`}
          >
            <div className="flex flex-wrap -space-x-1">
              {online.map((p) => (
                <Avatar key={p} name={p} size="sm" />
              ))}
            </div>
          </PeoplePanel>
          {!rowHref && (task ? (
            <PeoplePanel
              title={task.title}
              subtitle={`${task.code ?? task.id} · ${task.team}`}
            >
              <PropertiesPanel
                className="people-inline-facts"
                key={task.id}
                title={w.details}
                fields={[
                  {
                    id: "stage",
                    kind: "state",
                    label: w.status,
                    options: columns.map((c) => ({
                      id: c.id,
                      label: c.title,
                      icon: (
                        <span className="people-stage" data-stage={c.status} />
                      ),
                    })),
                    value: task.column,
                    onChange: (column) => update(patch({ column })),
                  },
                  {
                    id: "owner",
                    kind: "person",
                    label: w.owner,
                    options: people.map((id) => ({ id, label: id })),
                    value: task.assignee?.name ?? "",
                    onChange: (name) => update(patch({ assignee: { name } })),
                  },
                  {
                    id: "due",
                    kind: "date",
                    label: w.taskDue,
                    value: task.due ?? null,
                    onChange: (due) => update(patch({ due: due ?? undefined })),
                  },
                ]}
              />
              <div className="space-y-2">
                <h4 className="text-heading font-medium">
                  {w.subtasks} · {num(done(task))}/{num(task.steps.length)}
                </h4>
                <Meter className="h-1 w-full" value={done(task)} max={task.steps.length} />
              </div>
              <SortableList
                className="people-checklist"
                key={task.id + "-steps"}
                aria-label={w.subtasks}
                size="sm"
                removable={false}
                disabled={busy}
                items={task.steps.map((s) => ({
                  id: s.id,
                  textValue: s.name,
                  label: (
                    <span
                      className={
                        s.done
                          ? "text-ink-secondary line-through"
                          : "text-sm font-medium"
                      }
                    >
                      {s.name}
                    </span>
                  ),
                  leading: (
                    <Checkbox
                      className="people-round"
                      aria-label={s.name}
                      checked={s.done}
                      onCheckedChange={(done) =>
                        save(
                          patch({
                            steps: task.steps.map((x) =>
                              x.id === s.id ? { ...s, done } : x,
                            ),
                          }),
                        )
                      }
                    />
                  ),
                  trailing: <Avatar size="xs" name={s.owner} />,
                }))}
                onItemsChange={(next) =>
                  save(
                    patch({
                      steps: next.map((s) =>
                        task.steps.find((x) => x.id === s.id)!,
                      ),
                    }),
                  )
                }
              />
              {!addingStep ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-ink-secondary"
                  leadingIcon={<Plus />}
                  onClick={() => showEntry(true)}
                >
                  {w.newStep}
                </Button>
              ) : (
                <form
                  className="flex items-center gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (step.trim())
                      save(
                        patch({
                          steps: [
                            ...task.steps,
                            {
                              id: crypto.randomUUID(),
                              name: step.trim(),
                              done: false,
                              owner: task.assignee?.name ?? people[0],
                            },
                          ],
                        }),
                        () => {
                          write("");
                          showEntry(false);
                        },
                      );
                  }}
                >
                  <Input
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        write("");
                        showEntry(false);
                      }
                    }}
                    aria-label={w.subtasks}
                    placeholder={w.subtasks}
                    value={step}
                    onValueChange={write}
                  />
                  <Button
                    type="submit"
                    disabled={!step.trim() || busy}
                    variant="outline"
                  >
                    {w.add}
                  </Button>
                </form>
              )}
              {discussion && (
                <Discussion
                  key={task.id + "-conversation"}
                  {...discussion(task)}
                />
              )}
            </PeoplePanel>
          ) : (
            <Blank />
          ))}
        </div>
      </div>
    </section>
  );
}
