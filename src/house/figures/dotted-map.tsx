import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { aspectOf, cropView, dotLattice, onLand, project, type DottedMapCrop, type DottedMapOutline } from "@/house/figures/dotted-map-grid";
import { cn } from "@/lib/utils";

import "./dotted-map.css";

export type { DottedMapCrop, DottedMapInset, DottedMapOutline, GeoBox, LonLat } from "@/house/figures/dotted-map-grid";

export interface DottedMapPoint {
  id: string;
  lng: number;
  lat: number;
  /** Happening now: drawn in the success mark. Otherwise a quiet grey point. */
  live?: boolean;
}

/** The caption under the map for one point: where, in bold, then what happened and when. */
export interface DottedMapCallout {
  pointId: string;
  title: ReactNode;
  detail?: ReactNode;
}

export interface DottedMapProps {
  /** The land, from the product (a country, a region, a site plan): the house ships no geography. */
  outline: DottedMapOutline;
  /** Places with a known position. One at sea or past the frame is counted by the page and not drawn here. */
  points?: DottedMapPoint[];
  /** The caption for one drawn point, under the map; its point is ringed and the same ringed mark leads it. */
  callout?: DottedMapCallout | null;
  /**
   * Draw the map larger than its box and let the box's top and right edges cut
   * it, for a map set in a page's corner, whose edges are the sheet's. The
   * window moves so no drawn point is lost.
   */
  crop?: DottedMapCrop;
  /** `top-right`: the dots strongest in that corner, gone toward the content (with `crop`, at the left edge and the foot). */
  fade?: "top-right" | "none";
  /** The caption's own spacing, for a map that runs to an edge its caption should not touch. */
  captionClassName?: string;
  /** Pixels between dots (default 6): enough land to know it by, few enough to stay behind. */
  pitch?: number;
  /** A dot's diameter in pixels (default 1.8). */
  dot?: number;
  /** A point's diameter in pixels (default 10). Points nearer than one and a half of it are drawn as one. */
  pointSize?: number;
  /** What the map says to a screen reader (what it counts). Without it the map is decoration. */
  label?: string;
  /** Sizes the map and its caption: a width, as `w-56`; the height follows the outline. */
  className?: string;
}

interface Mark {
  id: string;
  x: number;
  y: number;
  live: boolean;
  anchor: boolean;
}

/**
 * A dotted map: land as a lattice of faint dots clipped to an outline the
 * product supplies, with points where something is and one caption naming a
 * place. It is a backdrop: it takes no pointer events, so whatever is laid
 * over it stays clickable. A live point is the success mark; only the point
 * with the caption pulses, never under reduced motion.
 *
 * Three rules, learned on a real one:
 * - **The outline wins over the callout.** Nothing is laid on the land: the
 *   caption sits under the map, right-aligned, its point ringed, and the same
 *   ringed mark leads the caption so the eye joins the two.
 * - **The whole shape, unless a corner cuts it.** The map is as tall as its
 *   outline at its width; islands far off come nearer through `insets`, not
 *   by cutting the frame. Only a map set in a page's corner is cut (`crop`),
 *   by the sheet's own edges, fading toward the content, and its window moves
 *   so every drawn point stays inside it.
 * - **A point outside the outline is counted, not drawn.** One at sea (beyond
 *   a dot or two of slack for a hand-drawn coast) or past the frame is left
 *   off the map; the label the page writes beside it (`LiveMark` and a count)
 *   still counts it. Points closer than the eye can part are one mark.
 */
export function DottedMap({ outline, points = [], callout, crop, fade = "none", pitch = 6, dot = 1.8, pointSize = 10, label, className, captionClassName }: DottedMapProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () =>
      setBox((previous) => (previous.width === node.clientWidth && previous.height === node.clientHeight ? previous : { width: node.clientWidth, height: node.clientHeight }));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const aspect = aspectOf(outline);
  // A dot and a half of slack, in degrees of longitude at the frame's width: a port on a hand-drawn coast stays on the map.
  const reach = crop ? box.width * crop.zoom : box.width;
  const slack = reach > 0 ? ((outline.frame.east - outline.frame.west) / reach) * pitch * 1.5 : 0;
  const drawn = box.width > 0 ? points.flatMap((point) => (onLand(outline, point.lng, point.lat, slack) ? [{ point, at: project(outline, point.lng, point.lat)! }] : [])) : [];
  const view = crop
    ? cropView(outline, box.width, box.height, crop, drawn.map(({ at }) => at))
    : { frame: box.width, window: { left: 0, top: 0, width: box.width, height: box.width / aspect } };
  const { frame } = view;
  const { left, top, width, height } = view.window;
  const tall = frame / aspect;
  const path = useMemo(() => dotLattice(outline, frame, pitch, { left, top, width, height }), [outline, frame, pitch, left, top, width, height]);
  const marks = mergeMarks(
    drawn
      .map(({ point, at }) => ({ id: point.id, x: at.x * frame - left, y: at.y * tall - top, live: Boolean(point.live), anchor: point.id === callout?.pointId }))
      .filter((mark) => mark.x >= 0 && mark.x <= width && mark.y >= 0 && mark.y <= height),
    pointSize * 1.5,
  );
  const anchor = callout ? marks.find((mark) => mark.anchor) : undefined;

  return (
    <div className={cn("pointer-events-none flex flex-col items-end gap-2 select-none", className)}>
      <div
        ref={ref}
        role={label ? "img" : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        className="dotted-map relative w-full"
        style={{ aspectRatio: crop?.aspect ?? aspect, "--dotted-map-point": `${pointSize}px` } as CSSProperties}
      >
        {width > 0 ? (
          <svg
            aria-hidden
            className="dotted-map-dots absolute inset-0 size-full"
            data-fade={fade === "none" ? undefined : fade}
            data-crop={crop ? "" : undefined}
            viewBox={`0 0 ${width} ${height}`}
            preserveAspectRatio="xMinYMin meet"
          >
            <path d={path} strokeWidth={dot} strokeLinecap="round" fill="none" />
          </svg>
        ) : null}
        {marks.map((mark) => (
          <span
            key={mark.id}
            aria-hidden
            className="dotted-map-point"
            data-state={mark.live ? "live" : undefined}
            data-live={(mark.live && mark.anchor) || undefined}
            data-anchor={mark === anchor || undefined}
            style={{ left: mark.x, top: mark.y }}
          />
        ))}
      </div>
      {anchor && callout ? (
        <div aria-hidden className={cn("flex max-w-full min-w-0 flex-col items-end text-right", captionClassName)}>
          <span className="flex max-w-full min-w-0 items-center gap-1.5 text-xs font-semibold text-ink">
            <span className="dotted-map-mark" data-state={anchor.live ? "live" : undefined} data-anchor />
            <span className="truncate">{callout.title}</span>
          </span>
          {callout.detail ? <span className="block max-w-full truncate text-xs text-ink-secondary tabular-nums">{callout.detail}</span> : null}
        </div>
      ) : null}
    </div>
  );
}

/** Points nearer than `reach` px drawn as one mark, at the first of them: the caption's point first, then the live ones. */
function mergeMarks(points: Mark[], reach: number): Mark[] {
  const order = [...points].sort((a, b) => Number(b.anchor) - Number(a.anchor) || Number(b.live) - Number(a.live));
  const marks: Mark[] = [];
  for (const point of order) {
    const near = marks.find((mark) => Math.hypot(mark.x - point.x, mark.y - point.y) < reach);
    if (near) {
      near.live ||= point.live;
      near.anchor ||= point.anchor;
    } else marks.push({ ...point });
  }
  return marks;
}

/** The live point on its own, for the label that counts what the map shows: the same point, pulsing; grey when nothing is live. */
export function LiveMark({ live = true, className }: { live?: boolean; className?: string }) {
  return <span aria-hidden className={cn("dotted-map-mark", className)} data-state={live ? "live" : undefined} data-live={live || undefined} />;
}
