import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/utils";

import { startScrollEdges } from "./scroll-edges";
import { createScrollbars, type Snapshot, type ThumbView } from "./scrollbar-engine";

const NONE: Snapshot = { thumbs: [], host: null };

/**
 * The app's one scrollbar. No scroller has a native bar (`styles/scrollbars.css`
 * removes it everywhere), so none ever takes width from what it holds; this
 * layer draws a vertical thumb over the content instead, for whichever scroller
 * is moving or has the pointer at its edge: the page, a table's frame, a sheet,
 * a menu, the copilot's thread, a vendored component's own panel. Sideways there
 * is no bar at all: the layer starts the engine that fades whatever runs on
 * sideways at the side that has more and keeps the page itself from moving
 * (`scroll-edges.ts`). It is mounted once, in the shell, and finds scrollers
 * itself (`scrollbar-engine.ts`): a screen never mounts or configures it.
 *
 * It is not in the way: a hidden thumb takes no pointer, a shown one is a
 * small grab handle along the edge, and with reduced motion it simply appears
 * and disappears.
 */
export function ScrollbarLayer() {
  const layer = useRef<HTMLDivElement>(null);
  const [snapshot, setSnapshot] = useState<Snapshot>(NONE);
  const [engine] = useState(() =>
    createScrollbars(
      (next) =>
        setSnapshot((prev) => (prev.thumbs.length === 0 && next.thumbs.length === 0 && prev.host === next.host ? prev : next)),
      () => layer.current?.getBoundingClientRect() ?? { left: 0, top: 0 },
      (node) => Boolean(layer.current?.contains(node)),
    ),
  );

  useEffect(() => engine.start(), [engine]);
  useEffect(() => startScrollEdges(), []);
  // Moving into or out of a dialog changes the layer's origin: measure again.
  useLayoutEffect(() => engine.refresh(), [engine, snapshot.host]);

  return createPortal(
    <div ref={layer} data-slot="scrollbar-layer" aria-hidden>
      {snapshot.thumbs.map((view) => (
        <Thumb key={view.key} view={view} engine={engine} />
      ))}
    </div>,
    snapshot.host ?? document.body,
  );
}

function Thumb({ view, engine }: { view: ThumbView; engine: ReturnType<typeof createScrollbars> }) {
  const vertical = view.axis === "y";
  return (
    <div
      data-axis={view.axis}
      data-awake={view.awake || undefined}
      data-ground={view.dark ? "dark" : undefined}
      style={{ left: view.left, top: view.top, width: view.width, height: view.height }}
      onPointerEnter={() => engine.enter(view)}
      onPointerLeave={engine.leave}
      onPointerDown={(event) => engine.down(view, event)}
      onPointerMove={engine.move}
      onPointerUp={engine.up}
      onPointerCancel={engine.up}
      onClick={(event) => event.stopPropagation()}
      onWheel={(event) => engine.wheel(view, event)}
      className="group/thumb pointer-events-none absolute touch-none overscroll-contain data-awake:pointer-events-auto"
    >
      <span
        className={cn(
          "absolute rounded-full bg-(--scrollbar-thumb) opacity-0 transition-[opacity,width,height,background-color] duration-(--duration-quick) ease-(--ease-smooth-out) group-data-awake/thumb:opacity-100 group-hover/thumb:bg-(--scrollbar-thumb-hover) motion-reduce:transition-none",
          vertical ? "inset-y-0 right-1 w-1.5 group-hover/thumb:w-2" : "inset-x-0 bottom-1 h-1.5 group-hover/thumb:h-2",
        )}
      />
    </div>
  );
}
