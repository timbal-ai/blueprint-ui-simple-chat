import type { CSSProperties, MouseEventHandler } from "react";

import { SideScroll } from "@/house/layout/side-scroll";
import { words } from "@/house/locale";
import { safeHref } from "@/lib/safe-url";
import { cn } from "@/lib/utils";
import { Avatar } from "@/stacks/ui/avatar";
import { BoardHeading } from "./board-heading";
import { KanbanBoard, type KanbanBoardProps, type KanbanCard } from "./kanban-board";
import { groupBoard, type PipelineItem, type PipelineStage } from "./board-model";

export type { PipelineItem, PipelineStage } from "./board-model";

export interface PipelineBoardProps<T extends PipelineItem = PipelineItem> {
  label?: string;
  className?: string;
  unit?: readonly [string, string];
  emptyText?: string;
  stages: readonly PipelineStage[];
  items: readonly T[];
  itemHref?: (item: T) => string;
  onNavigate?: MouseEventHandler<HTMLAnchorElement>;
  /** Editable pipelines share the sortable board and its keyboard movement. */
  editing?: Pick<KanbanBoardProps, "onAdd" | "onCardsChange" | "onSelectedChange" | "columnWidth" | "addInHeader"> & {
    card: (item: T) => Omit<KanbanCard, "id" | "column">;
  };
}

function ItemContent({ item }: { item: PipelineItem }) {
  const { name, detail, meta, status } = item;
  const date = meta && <span className="ml-auto text-xs text-ink-secondary tabular-nums">{meta}</span>;
  return (
    <>
      <span className="flex flex-wrap items-center gap-2">
        <Avatar name={name} size="xs" className="pipeline-initial" />
        <span className="grow font-medium">{name}</span>
        {!status && date}
      </span>
      {detail && <span className="mt-0.5 block text-xs text-ink-secondary">{detail}</span>}
      {status && (
        <span className="mt-2 flex flex-wrap items-center gap-2 text-xs">
          <span data-tone={status.tone ?? "neutral"} className="inline-flex items-center gap-1.5 font-medium text-tone-fg">
            <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-tone-mark" />
            {status.label}
          </span>
          {date}
        </span>
      )}
    </>
  );
}

export function PipelineBoard<T extends PipelineItem>({
  label = words.boards.pipeline, className, unit = words.boards.unit, emptyText = words.boards.empty,
  stages, items, itemHref, onNavigate, editing,
}: PipelineBoardProps<T>) {
  if (editing) {
    const { card, ...actions } = editing;
    return <KanbanBoard addInHeader {...actions} compactFacts fill className={className} aria-label={label}
      columns={stages.map((stage, i) => ({ ...stage, title: stage.label,
        status: i === stages.length - 1 ? "done" : i === 0 ? "todo" : "in-progress" }))}
      cards={items.map((item) => ({ href: itemHref?.(item), ...card(item), id: item.id, column: item.stage }))} />;
  }
  const groups = groupBoard(items, (item) => item.stage);
  return (
    <SideScroll role="region" aria-label={label} className={cn("pipeline-board flex items-start gap-3", className)} style={{ "--board-lanes": stages.length } as CSSProperties}>
      {stages.map((stage, index) => {
        const rows = groups.get(stage.id) ?? [];
        return (
          <section key={stage.id} data-shares aria-label={stage.label} className="board-lane">
            <BoardHeading column={stage} name={stage.label} size={rows.length} unit={unit}
              icon={
                <svg aria-hidden viewBox="0 0 16 16" className="pipeline-progress size-4 shrink-0" fill="none" strokeWidth="2"
                  data-tone={stage.tone === "gray" ? undefined : stage.tone}>
                  <circle cx="8" cy="8" r="6" stroke="var(--pipeline-track)" />
                  <circle cx="8" cy="8" r="6" stroke="currentColor" pathLength={stages.length}
                    strokeDasharray={`${index + 1} ${stages.length}`} transform="rotate(-90 8 8)" />
                </svg>
              }
            />
            {rows.length ? (
              <ul className="flex flex-col gap-2">
                {rows.map((item) => {
                  const safeLink = safeHref(itemHref?.(item));
                  return (
                    <li key={item.id}>
                      {safeLink
                        ? <a href={safeLink} onClick={onNavigate} className="pipeline-card"><ItemContent item={item} /></a>
                        : <div className="pipeline-card"><ItemContent item={item} /></div>}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="px-2 pt-1 pb-3 text-xs text-ink-secondary">{emptyText.replaceAll("{stage}", () => stage.label)}</p>
            )}
          </section>
        );
      })}
    </SideScroll>
  );
}
