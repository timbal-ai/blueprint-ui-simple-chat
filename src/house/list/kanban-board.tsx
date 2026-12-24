import { PriorityMark } from "./grouped-list";
import { GlyphButton } from "@/house/controls/glyph-button";
import { DropdownMenu } from "@/house/controls/dropdown-menu";
import { ListChecks, Calendar, MessageSquare, MoreHorizontal, Plus, ProgressComplete, ProgressNone, ProgressPartial } from "@/house/icons";
import { num } from "@/house/format";
import { SideScroll } from "@/house/layout/side-scroll";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Avatar } from "@/stacks/ui/avatar";
import { BoardHeading } from "./board-heading";
import { boardDue, groupBoard, sortColumn, type KanbanCard, type KanbanColumn } from "./board-model";
import { useBoardMove } from "./board-move";
import { Link } from "react-router-dom";
import { useRecordClick } from "@/lib/list-return";
import { safeHref } from "@/lib/safe-url";
import { Fragment, type ComponentProps, type CSSProperties, type MouseEvent } from "react";

export type { KanbanCard, KanbanColumn, KanbanLabel, KanbanPriority } from "./board-model";

export interface KanbanBoardProps {
  "aria-label"?: string;
  className?: string;
  columns: readonly KanbanColumn[];
  cards: readonly KanbanCard[];
  columnWidth?: number;
  fill?: boolean;
  compactFacts?: boolean;
  addInHeader?: boolean;
  canAdd?: boolean;
  canSort?: boolean;
  selectedId?: string | null;
  /** A drop identifies its card; sorting a whole column has no single moved card. */
  onCardsChange?: (cards: KanbanCard[], movedId?: string) => void;
  onSelectedChange?: (id: string | null) => void;
  onAdd?: (column: string) => void;
}

function ColumnMark({ status }: Pick<KanbanColumn, "status">) {
  if (!status) return null;
  const Mark = status === "done" ? ProgressComplete : status === "in-progress" ? ProgressPartial : ProgressNone;
  const tone = status === "done" ? "success" : status === "in-progress" ? "info" : status === "in-review" ? "warning" : "neutral";
  return <span data-tone={tone} className="shrink-0"><Mark aria-hidden className="size-3.5 text-tone-mark" /></span>;
}

/** A card that opens its record. A drop is not a click, and the browser's own drag of a link stays out of the way. */
function CardLink({ wasDragged, ...props }: ComponentProps<typeof Link> & { wasDragged: () => boolean }) {
  const open = useRecordClick();
  return (
    <Link {...props} draggable={false} onClick={(event: MouseEvent<HTMLAnchorElement>) => {
      if (event.detail && wasDragged()) event.preventDefault();
      else open(event);
    }} />
  );
}

function CardContent({ card, compact }: { card: KanbanCard; compact?: boolean }) {
  const { code, title, detail, assignee, labels } = card;
  const { due, priority } = card.quiet ? {} as Partial<KanbanCard> : card;
  // With nothing over the title, the person stands on its line.
  const over = !!code || (compact && !!priority);
  return (
    <>
      {over && (
        <span className="flex items-center justify-between gap-2 text-xs font-medium text-ink-secondary">
          <span className="inline-flex items-center gap-1">{compact && priority && <PriorityMark priority={priority} />}{code}</span>
          {assignee && <Avatar name={assignee.name} size="xs" />}
        </span>
      )}
      <span className="flex flex-col gap-0.5">
        <span className="flex items-start justify-between gap-2">
          <span className="kanban-title text-sm leading-5 font-medium">{title}</span>
          {!over && assignee && <Avatar name={assignee.name} size="xs" className="shrink-0" />}
        </span>
        {detail && <span className="text-body text-ink-secondary">{detail}</span>}
      </span>
      {!!labels?.length && (
        <span className="flex flex-wrap gap-1 text-xs">
          {labels.map(({ label, tone }, index) => (
            <span key={`${label}-${index}`} data-tone={tone} className="kanban-label rounded-full px-2 py-0.5">{label}</span>
          ))}
        </span>
      )}
      {((priority && !compact) || due || !!card.comments || card.progress) && (
        <span className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
          {priority && !compact && <span>{words.boards.priority[priority]}</span>}
          {due && <span className="flex items-center gap-1"><Calendar aria-hidden className="size-4 shrink-0" />{boardDue(due)}</span>}
          {!!card.comments && <span className="flex items-center gap-1"><MessageSquare aria-hidden className="size-4"/>{num(card.comments)}</span>}
          {card.progress && <span className="flex items-center gap-1">{compact ? <ListChecks aria-hidden className="size-4"/> : <ProgressComplete aria-hidden className="size-4"/>}{card.progress.map(n=>num(n)).join("/")}</span>}
        </span>
      )}
    </>
  );
}

export function KanbanBoard({
  "aria-label": label = words.boards.kanban, className, columns, cards, columnWidth = 256, fill,
  compactFacts, addInHeader, canSort = true, canAdd = true, onAdd, selectedId, onSelectedChange, onCardsChange,
}: KanbanBoardProps) {
  const groups = groupBoard(cards, (card) => card.column);
  const { root, move, lifted, landing, instructions, message, bind, wasDragged } = useBoardMove(columns, cards, groups, onCardsChange);
  return (
    <>
      <SideScroll ref={root} role="region" aria-label={label} className={cn("kanban-board flex items-start gap-3", className)} style={{ "--board-lanes": columns.length } as CSSProperties}>
        {columns.map((column) => {
          const rows = groups.get(column.id) ?? [];
          const target = move?.column === column.id;
          const peers = target ? rows.filter((card) => card.id !== move.id) : [];
          const before = target ? peers[move.index]?.id : undefined;
          // Where it will land: an empty place its size under the pointer; by keyboard, the card itself.
          const moving = target ? cards.find((card) => card.id === move.id) : undefined;
          const slot = moving && (
            <div data-board-slot aria-hidden className={cn("kanban-slot", !lifted && "kanban-card")} style={lifted ? { height: lifted.height } : undefined}>
              {lifted ? null : <CardContent card={moving} compact={compactFacts} />}
            </div>
          );
          return (
            <section key={column.id} data-board-column={column.id} data-shares={fill || undefined} aria-label={column.title}
              className={cn("board-lane shrink-0 bg-surface-sunken", fill && "grow")} style={{ flexBasis: columnWidth }}>
              <BoardHeading column={column} name={column.title} size={rows.length}
                icon={column.icon ?? (compactFacts ? <span aria-hidden className="people-stage" data-stage={column.status} /> : <ColumnMark status={column.status} />)}
                actions={<>
                  {addInHeader && canAdd && onAdd && (
                    <span className="ml-auto hidden sm:flex">
                      <GlyphButton size="sm" variant="ghost" label={words.boards.add(column.title)} onClick={() => onAdd(column.id)}>
                        <Plus />
                      </GlyphButton>
                    </span>
                  )}
                  {canSort && onCardsChange && (
                  <DropdownMenu trigger={<MoreHorizontal aria-hidden className="size-4.5" />} triggerLabel={words.boards.sort(column.title)}
                    className="ml-auto" triggerClassName="kanban-action" align="end" width={200}
                    groups={[{ items: [
                      { id: "priority", label: words.boards.byPriority, onSelect: () => onCardsChange(sortColumn(cards, column.id, "priority")) },
                      { id: "due", label: words.boards.byDue, onSelect: () => onCardsChange(sortColumn(cards, column.id, "due")) },
                    ] }]} />
                  )}
                </>}
              />
              <div className="relative flex flex-col gap-2">
                {rows.map((card) => {
                  const to = safeHref(card.href);
                  const look = {
                    ...bind(card),
                    "data-moving": move?.id === card.id || undefined,
                    "data-lifted": lifted?.id === card.id || undefined,
                    "data-landing": landing === card.id || undefined,
                    // A finger on a link scrolls or opens it; the stage then changes on the record's page.
                    className: cn("kanban-card", onCardsChange && "cursor-grab", onCardsChange && !to && "touch-none"),
                  };
                  const face = to ? (
                  <CardLink to={to} {...look} wasDragged={wasDragged}>
                    <CardContent card={card} compact={compactFacts} />
                  </CardLink>
                  ) : (
                  <button type="button" {...look}
                    aria-pressed={onSelectedChange ? selectedId === card.id : undefined}
                    disabled={!onCardsChange && !onSelectedChange}
                    onClick={(event) => {
                      if (!event.detail || !wasDragged()) onSelectedChange?.(selectedId === card.id ? null : card.id);
                    }}>
                    <CardContent card={card} compact={compactFacts} />
                  </button>
                  );
                  return <Fragment key={card.id}>{before === card.id && slot}{face}</Fragment>;
                })}
                {!before && slot}
              </div>
              {canAdd && onAdd && (
                <GlyphButton variant="ghost" size="sm" label={words.boards.add(column.title)} onClick={() => onAdd(column.id)}>
                  <Plus aria-hidden className="size-4" />
                </GlyphButton>
              )}
            </section>
          );
        })}
      </SideScroll>
      {onCardsChange && (
        <>
          <span className="sr-only" id={instructions}>{words.boards.instructions}</span>
          <span className="sr-only" role="status">{message}</span>
        </>
      )}
    </>
  );
}
