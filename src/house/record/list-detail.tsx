import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { RecordDetail, RecordDetailEmpty, type RecordDetailProps } from "@/house/record/record-detail";
import { cn } from "@/lib/utils";

/** The page width from which the record stands beside its list (the grid's twelve columns, `Row`). */
const DOCK_FROM = 768;

/** True while the element is at least `min` wide: a container query a component can branch on. */
function useAtLeast(min: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(true);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => setWide(node.clientWidth >= min);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [min]);
  return { ref, wide };
}

/**
 * A list with the open record beside it, answering to the width the page
 * has (not the window's: a docked copilot narrows it). Wide, the record is a
 * dock in the last third, as tall as the list, scrolling inside itself; narrow,
 * it becomes a sheet over the list (`narrow="sheet"`) or stands under it
 * (`narrow="stack"`). With nothing open, `empty` keeps the dock's place with
 * one line; without it the list takes the whole width.
 *
 *   <ListDetail list={<TablePanel … />} record={open ? { title, badges, children } : null} onClose={close} />
 */
export function ListDetail({
  list,
  record,
  onClose,
  empty,
  narrow = "sheet",
  className,
}: {
  list: ReactNode;
  /** The open record, as `RecordDetail` takes it; `null` when none is open. */
  record: Omit<RecordDetailProps, "as" | "open" | "onClose"> | null;
  onClose: () => void;
  /** The dock's title and line while no record is open. */
  empty?: { title: ReactNode; text: ReactNode };
  narrow?: "sheet" | "stack";
  className?: string;
}) {
  const { ref, wide } = useAtLeast(DOCK_FROM);
  const docked = wide || narrow === "stack";
  const dock = record ? (
    <RecordDetail as="dock" onClose={onClose} {...record} className={cn(wide && "absolute inset-0", record.className)} />
  ) : empty ? (
    <RecordDetailEmpty title={empty.title} className={wide ? "absolute inset-0" : undefined}>
      {empty.text}
    </RecordDetailEmpty>
  ) : null;

  return (
    <div ref={ref} data-shares-row={dock ? "" : undefined} className={cn("flex min-h-0 min-w-0 flex-1 flex-col", className)}>
      {docked && dock ? (
        <div className={cn("min-h-0 flex-1 gap-4", wide ? "grid grid-cols-12" : "flex flex-col")}>
          <div className={cn("flex min-h-0 min-w-0 flex-col", wide && "col-span-8")}>{list}</div>
          <div className={cn("min-w-0", wide && "relative col-span-4 min-h-0")}>{dock}</div>
        </div>
      ) : (
        <>
          {list}
          {record ? <RecordDetail as="sheet" open onClose={onClose} {...record} /> : null}
        </>
      )}
    </div>
  );
}
