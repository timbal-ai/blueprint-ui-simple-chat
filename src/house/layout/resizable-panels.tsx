import { Fragment, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "@/house/controls/toast";
import { words } from "@/house/locale";
import { storageKey } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { moveBoundary, paneLayout, type PaneLayout } from "./pane-sizes";

export interface ResizablePane {
  label: string;
  /** Percent of the available span. Initial sizes must add up to 100. */
  initial: number;
  min: number;
  content: ReactNode;
}
export interface ResizablePanelsProps {
  name: string;
  panes: readonly [ResizablePane, ResizablePane] | readonly [ResizablePane, ResizablePane, ResizablePane];
  onLayout?: (layout: PaneLayout) => void | Promise<void>;
}

export function ResizablePanels(props: ResizablePanelsProps) {
  return <Split key={props.name} {...props} />;
}
function Split({ name, panes, onLayout }: ResizablePanelsProps) {
  const key = storageKey(`panes:${name}`);
  const min = panes.map((p) => p.min);
  const frame = useRef<HTMLDivElement>(null);
  const [vertical, setVertical] = useState(false);
  const [busy, setBusy] = useState(false);
  const [layout, setLayout] = useState<PaneLayout>(() => {
    const initial = { sizes: panes.map((p) => p.initial), folded: null };
    try {
      return paneLayout(JSON.parse(localStorage.getItem(key) ?? "null"), min) ?? initial;
    } catch {
      return initial;
    }
  });
  const [drag, setDrag] = useState<{ start: number; index: number; span: number; sizes: number[] } | null>(null);
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => setVertical(entry.contentRect.width < 560));
    observer.observe(frame.current!);
    return () => observer.disconnect();
  }, []);
  async function save(next: PaneLayout) {
    if (busy) return;
    const previous = layout;
    setBusy(true);
    setLayout(next);
    try {
      await onLayout?.(next);
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* Storage may be disabled. */
      }
    } catch {
      setLayout(previous);
      toast.error(words.confirm.failed);
    } finally {
      setBusy(false);
    }
  }
  const sizes = drag?.sizes ?? layout.sizes;
  function fold(i: number) {
    setDrag(null);
    void save({ ...layout, folded: layout.folded === i ? null : i });
  }
  return (
    <div
      className={cn(
        "flex h-96 min-w-0 overflow-hidden rounded-(--r-card) bg-card text-body shadow-(--shadow-surface)",
        vertical && "h-136 flex-col",
      )}
      ref={frame}
    >
      {panes.map((p, i) => {
        const folded = i === layout.folded;
        const shown = folded ? 0 : sizes[i];
        return (
          <Fragment key={p.label}>
            <section
              aria-label={p.label}
              style={{ flex: folded ? "0 0 44px" : `${shown} 1 0` }}
              className="min-h-0 min-w-0 overflow-x-hidden overflow-y-auto wrap-anywhere"
            >
              {folded ? (
                <button
                  type="button"
                  className={cn("grid size-full place-items-center font-medium", !vertical && "[writing-mode:vertical-rl]")}
                  onClick={() => fold(i)}
                >
                  {p.label}
                </button>
              ) : (
                p.content
              )}
            </section>
            {i < panes.length - 1 && (
              <div
                role="separator"
                tabIndex={0}
                aria-label={p.label}
                aria-description={words.parts.datagrid.resizablePanels.keys}
                aria-orientation={vertical ? "horizontal" : "vertical"}
                aria-valuenow={Math.round(shown)}
                aria-valuemin={0}
                aria-valuemax={Math.round(sizes[i] + sizes[i + 1] - min[i + 1])}
                className={cn(
                  "group relative z-10 flex shrink-0 touch-none items-center justify-center bg-hairline outline-none select-none before:absolute hover:bg-brand focus-visible:bg-brand",
                  vertical
                    ? "h-px cursor-row-resize before:h-11 before:w-full"
                    : "w-px cursor-col-resize before:h-full before:w-6",
                )}
                onDoubleClick={() => fold(i)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setDrag(null);
                    return;
                  }
                  if (e.key === "Enter") {
                    e.preventDefault();
                    fold(i);
                    return;
                  }
                  const step = e.shiftKey ? 10 : 2;
                  const delta = (
                    {
                      [vertical ? "ArrowUp" : "ArrowLeft"]: -step,
                      [vertical ? "ArrowDown" : "ArrowRight"]: step,
                      Home: -100,
                      End: 100,
                    } as Record<string, number>
                  )[e.key];
                  if (delta === undefined) return;
                  e.preventDefault();
                  void save({ sizes: moveBoundary(layout.sizes, min, i, delta), folded: null });
                }}
                onPointerDown={(e) => {
                  if (busy || e.button !== 0 || !frame.current) return;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setDrag({
                    index: i,
                    start: vertical ? e.clientY : e.clientX,
                    span: vertical ? frame.current.clientHeight : frame.current.clientWidth,
                    sizes: layout.sizes,
                  });
                }}
                onPointerMove={(e) => {
                  if (drag?.index !== i) return;
                  const delta = (((vertical ? e.clientY : e.clientX) - drag.start) * 100) / drag.span;
                  setDrag({ ...drag, sizes: moveBoundary(layout.sizes, min, i, delta) });
                }}
                onLostPointerCapture={() => setDrag(null)}
                onPointerUp={() => {
                  if (drag?.index === i && drag.sizes.some((v, j) => Math.abs(v - layout.sizes[j]) > 0.1))
                    void save({ sizes: drag.sizes, folded: null });
                  setDrag(null);
                }}
              >
                <span
                  className={cn(
                    "shrink-0 rounded-full bg-brand opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
                    vertical ? "h-1 w-8 opacity-100" : "h-8 w-1",
                    drag?.index === i && "opacity-100",
                  )}
                />
              </div>
            )}
          </Fragment>
        );
      })}
    </div>
  );
}
