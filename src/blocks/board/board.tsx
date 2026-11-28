import { useMemo, useState, type ReactNode } from "react";
import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import { BlockStates } from "@/blocks/block-states";
import type { BlockStateProps } from "@/blocks/state";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { DURATION_FAST, EASE_SMOOTH_OUT } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { Plus } from "@/ui/icons";
import { Skeleton } from "@/ui/skeleton";

export interface BoardColumn {
  id: string;
  title: string;
  /** The most cards the stage should hold. Going over it is shown, not blocked. */
  limit?: number;
}

export interface BoardMove {
  cardId: string;
  toColumnId: string;
  /** The card's position in the column it lands in, counted without the card itself. */
  toIndex: number;
}

export interface BoardProps<Card> extends BlockStateProps {
  /** Accessible name of the board: what moves through it ("Deals"). */
  label: string;
  columns: BoardColumn[];
  /** Every card, in the order they sit in their columns. */
  cards: Card[];
  getCardId: (card: Card) => string;
  getColumnId: (card: Card) => string;
  /** The card's name, for the drag announcements a screen reader hears. */
  getCardLabel: (card: Card) => string;
  /** What a card shows: usually a `BoardCard`. */
  renderCard: (card: Card) => ReactNode;
  /** A card was dropped somewhere new. The page updates `cards` (and saves). Leave out for a read-only board. */
  onMove?: (move: BoardMove) => void;
  /** Makes a card open its record: a click, or Enter. */
  onCardOpen?: (card: Card) => void;
  /** Adds a quiet "+" to each column's header. */
  onAdd?: (columnId: string) => void;
  /** After the column's count: a sum, an average. */
  columnAside?: (column: BoardColumn, cards: Card[]) => ReactNode;
}

type Layout = Record<string, string[]>;

const SKELETON_CARDS = [3, 2, 4, 1];

/**
 * Move work through stages: columns of cards, dragged between and within
 * columns with the pointer or the keyboard (Space lifts and drops, arrows
 * move, Escape puts it back). Controlled: the block reports the move and the
 * page changes `cards`. It fills its container; columns scroll on their own
 * and the board scrolls sideways, one column at a time on a phone.
 *
 * @avoid Records with no stages: that is `DataTable`. Things on a date: that
 *   is `Schedule`. More than six or seven columns: the process needs fewer.
 * @example
 * <Board
 *   label="Deals"
 *   columns={STAGES}
 *   cards={deals}
 *   getCardId={(deal) => deal.id}
 *   getColumnId={(deal) => deal.stage}
 *   getCardLabel={(deal) => deal.name}
 *   renderCard={(deal) => <BoardCard title={deal.name} meta={deal.company} />}
 *   onMove={moveDeal}
 *   onCardOpen={(deal) => setOpenId(deal.id)}
 * />
 */
export function Board<Card>({
  label,
  columns,
  cards,
  getCardId,
  getColumnId,
  getCardLabel,
  renderCard,
  onMove,
  onCardOpen,
  onAdd,
  columnAside,
  loading,
  error,
  empty,
}: BoardProps<Card>) {
  const reduceMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<string | null>(null);
  // The order while a card is in the air. The props are the truth the rest of the time.
  const [draft, setDraft] = useState<Layout | null>(null);

  const byId = useMemo(() => new Map(cards.map((card) => [getCardId(card), card])), [cards, getCardId]);
  const fromProps = useMemo(() => {
    const layout: Layout = Object.fromEntries(columns.map((column) => [column.id, []]));
    for (const card of cards) layout[getColumnId(card)]?.push(getCardId(card));
    return layout;
  }, [columns, cards, getCardId, getColumnId]);
  const layout = draft ?? fromProps;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    // Enter is left for opening the card.
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      keyboardCodes: { start: ["Space"], cancel: ["Escape"], end: ["Space", "Enter"] },
    }),
  );

  const columnOf = (id: UniqueIdentifier, within: Layout) =>
    id in within ? String(id) : Object.keys(within).find((columnId) => within[columnId].includes(String(id)));
  const columnTitle = (columnId: string | undefined) => columns.find((column) => column.id === columnId)?.title ?? "";
  const cardLabel = (id: UniqueIdentifier) => {
    const card = byId.get(String(id));
    return card ? getCardLabel(card) : "Card";
  };

  const onDragStart = ({ active }: DragStartEvent) => {
    setActiveId(String(active.id));
    setDraft(fromProps);
  };

  const onDragOver = ({ active, over }: DragOverEvent) => {
    if (!over || !draft) return;
    const from = columnOf(active.id, draft);
    const to = columnOf(over.id, draft);
    if (!from || !to || from === to) return;
    const overIndex = draft[to].indexOf(String(over.id));
    const next = { ...draft, [from]: draft[from].filter((id) => id !== active.id) };
    const target = [...draft[to]];
    target.splice(overIndex === -1 ? target.length : overIndex, 0, String(active.id));
    next[to] = target;
    setDraft(next);
  };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    const current = draft;
    setActiveId(null);
    setDraft(null);
    if (!over || !current) return;
    const column = columnOf(active.id, current);
    if (!column) return;
    const order = current[column];
    const overIndex = order.indexOf(String(over.id));
    const fromIndex = order.indexOf(String(active.id));
    const settled = overIndex === -1 ? order : arrayMove(order, fromIndex, overIndex);
    const toIndex = settled.indexOf(String(active.id));
    const unchanged = fromProps[column]?.indexOf(String(active.id)) === toIndex;
    if (!unchanged) onMove?.({ cardId: String(active.id), toColumnId: column, toIndex });
  };

  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${cardLabel(active.id)}.`,
    onDragOver: ({ active, over }) => {
      if (!over || !draft) return undefined;
      const column = columnOf(over.id, draft);
      const position = column ? draft[column].indexOf(String(active.id)) + 1 : 0;
      return `${cardLabel(active.id)} is over ${columnTitle(column)}${position > 0 ? `, position ${position}` : ""}.`;
    },
    onDragEnd: ({ active, over }) =>
      over && draft ? `${cardLabel(active.id)} was dropped in ${columnTitle(columnOf(active.id, draft))}.` : `${cardLabel(active.id)} was put back.`,
    onDragCancel: ({ active }) => `Move cancelled. ${cardLabel(active.id)} was put back.`,
  };

  const active = activeId ? byId.get(activeId) : undefined;

  return (
    <div data-slot="board" className="flex min-h-0 flex-1 flex-col">
      <BlockStates
        loading={loading}
        error={error}
        empty={empty}
        isEmpty={columns.length === 0 || cards.length === 0}
        skeleton={
          <div className="flex gap-3 overflow-hidden">
            {SKELETON_CARDS.map((count, index) => (
              <div key={index} className="flex w-72 shrink-0 flex-col gap-2 rounded-xl bg-surface-sunken p-2 max-sm:w-5/6">
                <Skeleton className="m-1 h-4 w-24" />
                {Array.from({ length: count }, (_, card) => (
                  <Skeleton key={card} className="h-18 w-full rounded-lg" />
                ))}
              </div>
            ))}
          </div>
        }
      >
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={onDragStart}
          onDragOver={onDragOver}
          onDragEnd={onDragEnd}
          onDragCancel={() => {
            setActiveId(null);
            setDraft(null);
          }}
          accessibility={{
            announcements,
            screenReaderInstructions: {
              draggable: "Press Space to pick up the card, the arrow keys to move it, Space again to drop it, or Escape to put it back.",
            },
          }}
        >
          <div
            role="group"
            aria-label={label}
            className="flex min-h-0 flex-1 snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-2 sm:snap-none"
          >
            {columns.map((column) => {
              const ids = layout[column.id] ?? [];
              const columnCards = ids.map((id) => byId.get(id)).filter((card): card is Card => card !== undefined);
              return (
                <Column key={column.id} column={column} ids={ids} aside={columnAside?.(column, columnCards)} onAdd={onAdd}>
                  {columnCards.map((card) => (
                    <SortableCard
                      key={getCardId(card)}
                      id={getCardId(card)}
                      label={getCardLabel(card)}
                      disabled={!onMove}
                      busy={activeId !== null}
                      onOpen={onCardOpen ? () => onCardOpen(card) : undefined}
                    >
                      {renderCard(card)}
                    </SortableCard>
                  ))}
                </Column>
              );
            })}
          </div>
          <DragOverlay dropAnimation={reduceMotion ? null : { duration: DURATION_FAST * 1000, easing: `cubic-bezier(${EASE_SMOOTH_OUT.join(", ")})` }}>
            {active ? <div className={cn(CARD_FACE, "cursor-grabbing shadow-(--shadow-panel)")}>{renderCard(active)}</div> : null}
          </DragOverlay>
        </DndContext>
      </BlockStates>
    </div>
  );
}

const CARD_FACE = "rounded-lg bg-card px-3 py-2.5 shadow-(--shadow-surface)";

function Column({
  column,
  ids,
  aside,
  onAdd,
  children,
}: {
  column: BoardColumn;
  ids: string[];
  aside: ReactNode;
  onAdd?: (columnId: string) => void;
  children: ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });
  const over = column.limit !== undefined && ids.length > column.limit;
  const headingId = `board-column-${column.id}`;

  return (
    <section
      aria-labelledby={headingId}
      className="flex max-h-full w-72 shrink-0 snap-start flex-col self-start rounded-xl bg-surface-sunken max-sm:w-5/6"
    >
      <header className="flex h-10 shrink-0 items-center gap-2 pr-1.5 pl-3">
        <h3 id={headingId} className="truncate text-sm font-medium text-ink">
          {column.title}
        </h3>
        <span
          data-tone={over ? "warning" : undefined}
          title={over ? `Over the limit of ${column.limit}` : undefined}
          className={cn("text-sm tabular-nums", over ? "text-tone-fg" : "text-ink-tertiary")}
        >
          {ids.length}
          {column.limit === undefined ? null : ` / ${column.limit}`}
        </span>
        <span className="ml-auto flex items-center gap-1 text-sm text-ink-tertiary tabular-nums">
          {aside}
          {onAdd ? (
            <Button variant="ghost" size="xs" iconOnly aria-label={`Add to ${column.title}`} onClick={() => onAdd(column.id)}>
              <Plus />
            </Button>
          ) : null}
        </span>
      </header>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <div
          ref={setNodeRef}
          className={cn(
            "flex min-h-16 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain rounded-b-xl px-2 pb-2 transition-colors duration-(--duration-fast) ease-(--ease-smooth-out)",
            isOver && ids.length === 0 && "bg-fill-hover",
          )}
        >
          {children}
        </div>
      </SortableContext>
    </section>
  );
}

function SortableCard({
  id,
  label,
  disabled,
  busy,
  onOpen,
  children,
}: {
  id: string;
  label: string;
  disabled: boolean;
  /** A card is in the air somewhere on the board. */
  busy: boolean;
  onOpen?: () => void;
  children: ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id, disabled });

  return (
    <div
      ref={setNodeRef}
      // dnd-kit positions the card while it moves; these two values are its to set.
      style={{ transform: CSS.Translate.toString(transform), transition }}
      {...attributes}
      {...listeners}
      aria-label={label}
      onClick={onOpen}
      onKeyDown={(event) => {
        listeners?.onKeyDown?.(event);
        if (event.key === "Enter" && !busy && onOpen) {
          event.preventDefault();
          onOpen();
        }
      }}
      className={cn(
        CARD_FACE,
        "shrink-0 touch-manipulation outline-none focus-visible:shadow-(--shadow-focus)",
        onOpen ? "cursor-pointer" : !disabled && "cursor-grab",
        isDragging && "opacity-40",
      )}
    >
      {children}
    </div>
  );
}

/**
 * What a page does with `onMove` when its cards are in state: take the card
 * out and put it at its new place among its new column's cards.
 * `withColumn` returns the card as it is in that column.
 *
 * @example
 * onMove={(move) => setDeals((deals) => moveCard(deals, move, (deal) => deal.id, (deal) => deal.stage, (deal, stage) => ({ ...deal, stage })))}
 */
export function moveCard<Card>(
  cards: Card[],
  move: BoardMove,
  getCardId: (card: Card) => string,
  getColumnId: (card: Card) => string,
  withColumn: (card: Card, columnId: string) => Card,
): Card[] {
  const moving = cards.find((card) => getCardId(card) === move.cardId);
  if (!moving) return cards;
  const rest = cards.filter((card) => card !== moving);
  const before = rest.filter((card) => getColumnId(card) === move.toColumnId)[move.toIndex];
  const at = before ? rest.indexOf(before) : rest.length;
  return [...rest.slice(0, at), withColumn(moving, move.toColumnId), ...rest.slice(at)];
}
