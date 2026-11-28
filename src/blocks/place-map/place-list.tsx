import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";

import { BlockStates } from "@/blocks/block-states";
import type { Place } from "@/blocks/place-map/place";
import type { BlockStateProps } from "@/blocks/state";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/ui/skeleton";

export interface PlaceListProps extends BlockStateProps {
  /** Accessible name of the list: what the places are ("Stops"). */
  label: string;
  places: Place[];
  /** The place picked, here or on the `PlaceMap` beside it. */
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  /** The end of a row: a time, a distance, a `Badge`. */
  renderMeta?: (place: Place) => ReactNode;
  className?: string;
}

/**
 * The places on a `PlaceMap` as a list: a dot of each one's state, its name
 * and a quiet line. One is picked at a time, with a press or the arrow keys,
 * and the picked row scrolls into view when the map picks it.
 *
 * @avoid A list that needs sorting, columns or several ticked rows: that is
 *   `DataTable`.
 * @example
 * <PlaceList label="Stops" places={places} selectedId={stopId} onSelect={setStopId} renderMeta={(place) => windows[place.id]} />
 */
export function PlaceList({ label, places, selectedId, onSelect, renderMeta, loading, error, empty, className }: PlaceListProps) {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = listRef.current;
    const row = selectedId ? list?.querySelector<HTMLElement>(`[data-place="${CSS.escape(selectedId)}"]`) : null;
    if (!list || !row) return;
    // Scroll the list only: `scrollIntoView` would move the page under it too.
    const rowBox = row.getBoundingClientRect();
    const listBox = list.getBoundingClientRect();
    if (rowBox.top < listBox.top) list.scrollTop += rowBox.top - listBox.top;
    else if (rowBox.bottom > listBox.bottom) list.scrollTop += rowBox.bottom - listBox.bottom;
  }, [selectedId]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const options = [...(listRef.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])];
    const from = options.indexOf(event.target as HTMLElement);
    const to =
      event.key === "ArrowDown" ? from + 1 : event.key === "ArrowUp" ? from - 1 : event.key === "Home" ? 0 : event.key === "End" ? options.length - 1 : -1;
    const next = options[Math.min(Math.max(to, 0), options.length - 1)];
    if (to === -1 && event.key !== "ArrowUp") return;
    event.preventDefault();
    if (!next) return;
    next.focus();
    if (next.dataset.place) onSelect?.(next.dataset.place);
  };

  return (
    <BlockStates
      loading={loading}
      error={error}
      empty={empty}
      isEmpty={places.length === 0}
      skeleton={
        <div className="flex flex-col gap-1 p-1">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="h-12 w-full rounded-lg" />
          ))}
        </div>
      }
    >
      <div
        ref={listRef}
        role="listbox"
        aria-label={label}
        onKeyDown={onKeyDown}
        className={cn("flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto overscroll-contain", className)}
      >
        {places.map((place, index) => {
          const selected = place.id === selectedId;
          return (
            <div
              key={place.id}
              role="option"
              aria-selected={selected}
              data-place={place.id}
              data-tone={place.tone ?? "info"}
              tabIndex={selected || (!selectedId && index === 0) ? 0 : -1}
              onClick={() => onSelect?.(place.id)}
              onKeyDown={(event) => {
                if (event.key !== "Enter" && event.key !== " ") return;
                event.preventDefault();
                onSelect?.(place.id);
              }}
              className={cn(
                "flex min-h-12 shrink-0 cursor-pointer items-center gap-3 rounded-lg px-2.5 py-1.5 outline-none transition-colors duration-(--duration-quick) ease-(--ease-smooth-out) focus-visible:shadow-(--shadow-focus)",
                selected ? "bg-fill-selected" : "hover:bg-fill-hover",
              )}
            >
              <span aria-hidden className="size-2 shrink-0 rounded-full bg-tone-dot" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-ink">{place.label}</span>
                {place.detail ? <span className="block truncate text-sm text-ink-tertiary">{place.detail}</span> : null}
              </span>
              {renderMeta ? <span className="shrink-0 text-sm text-ink-secondary tabular-nums">{renderMeta(place)}</span> : null}
            </div>
          );
        })}
      </div>
    </BlockStates>
  );
}
