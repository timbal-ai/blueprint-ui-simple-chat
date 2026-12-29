import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { config } from "@/app/config";
import { Locate, Minus, Plus } from "@/house/icons";
import { SideScroll } from "@/house/layout/side-scroll";
import { words } from "@/house/locale";
import { safeHref } from "@/lib/safe-url";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { IconButton } from "@/stacks/ui/icon-button";
import { Skeleton, SkeletonGroup } from "@/stacks/ui/skeleton";

import type { mountRouteMap, RouteScene } from "./route-map-gl";
import { mapGeography, mapItems, position, type RouteMapGeography, type RouteMapPoint, type RouteMapRoute } from "./route-map-model";
import { TripOverlay } from "./route-map-trips";
import { TripDetail } from "./route-map-detail";
import "./route-map.css";

export type { RouteMapGeography, RouteMapHue, RouteMapItem, RouteMapPoint, RouteMapPosition, RouteMapRoute, RouteMapTrip } from "./route-map-model";

export type RouteMapProps = {
  /** What is being located, for assistive technology. */
  label: string;
  routes?: readonly RouteMapRoute[];
  points?: readonly RouteMapPoint[];
  /** Leave it out: the map brings the real streets. Only for ground no street map has (a yard, a floor plan). */
  geography?: RouteMapGeography;
  /** Single delivery destination: overlay the credit and reserve space for the address. */
  destination?: boolean;
  /** Optional action beside a tyre warning. Use a confirmation for a real send. */
  driverAction?: (id: string) => ReactNode;
  /** `false` when a list beside the map already names and picks the same places. */
  legend?: boolean;
  /** The size of the whole figure, including the selectable legend. */
  className?: string;
} & (
  | { focus?: undefined; onPick?: (id: string | null) => void }
  /** Pass both to share focus with a list. Picking again, Escape or the background clears it. */
  | { focus: string | null; onPick: (id: string | null) => void }
);

const t = words.routeMap;

/** Routes and independent markers. The same choices work before loading, by keyboard and without WebGL. */
export function RouteMap({ label, routes, points, geography, focus, onPick, driverAction, legend = true, className, destination }: RouteMapProps) {
  const { mode } = useTheme();
  const [local, setLocal] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const { items, omitted } = useMemo(() => mapItems(routes, points), [routes, points]);
  const base = useMemo(() => mapGeography(geography), [geography]);
  const selectedItem = items.find(({ id }) => id === (focus === undefined ? local : focus));
  const selected = selectedItem?.id ?? null;
  const tracking = items.some((item) => item.trip);
  const scene = useMemo(() => ({ items, focus: selected, geography: base }), [items, selected, base]);
  const pick = (id: string | null) => {
    const next = id === selected ? null : id;
    if (next === selected || (next !== null && !items.some((item) => item.id === next))) return;
    if (focus === undefined) setLocal(next);
    onPick?.(next);
  };

  return (
    <section
      data-slot="route-map"
      data-destination={destination || undefined}
      data-tracking={tracking}
      data-failed={failed}
      aria-label={label}
      onKeyDown={(event) => {
        if (event.key === "Escape" && selected) {
          event.stopPropagation();
          pick(null);
        }
      }}
      className={cn("flex min-w-0 flex-col overflow-hidden rounded-(--r-card) bg-card shadow-(--shadow-surface)", tracking ? "h-176 min-h-144" : "h-112 min-h-64", failed && "overflow-y-auto", className)}
    >
      {!items.length ? (
        <p role="status" className="m-auto p-4 text-body text-ink-secondary">{omitted ? t.invalid : t.empty}</p>
      ) : (
        <>
          {failed ? (
            <div className="flex items-center justify-between gap-2 p-3">
              <p role="status" className="text-body text-ink-secondary">{t.unavailable}</p>
              <Button size="sm" variant="secondary" onClick={() => setFailed(false)}>{words.layout.retry}</Button>
            </div>
          ) : (
            <MapViewport key={mode} scene={scene} pick={pick} failed={() => setFailed(true)} tracking={tracking} driverAction={driverAction}>
              {destination && <div aria-hidden className="route-destination-area" />}
            </MapViewport>
          )}
          {/* The key is one line that slides: a dozen names under a map are a second list. */}
          {(legend && !tracking && !destination) || failed ? <SideScroll y={failed} className={cn("border-t border-hairline", failed && "shrink-0")}><ul data-slot={failed ? undefined : "route-map-choices"} className={cn("flex gap-1 p-2", failed && "flex-col")}>
            {items.map(({ id, label, hue, path }) => (
              <li key={id} className={failed ? "min-w-0" : "shrink-0"}>
                <Button
                  variant={selected === id ? "secondary" : "ghost"}
                  size="sm"
                  aria-pressed={selected === id}
                  onClick={() => pick(id)}
                  className="route-map-choice max-w-full"
                >
                  <span aria-hidden data-hue={hue} className={cn("shrink-0 rounded-full bg-(--hue)", path.length === 1 ? "size-2.5" : "h-1 w-4")} />
                  <span className="min-w-0 text-left whitespace-normal wrap-anywhere">
                    {label}
                    <span className={failed ? "block text-xs text-ink-secondary tabular-nums" : "sr-only"}>
                      <span className="inline-block">{position(path[0])}</span>
                      {path.length > 1 ? <span className="inline-block ps-1">{`→ ${position(path.at(-1)!)}`}</span> : null}
                    </span>
                  </span>
                </Button>
              </li>
            ))}
          </ul></SideScroll> : null}
          {failed && selectedItem?.trip ? (
            <div className="mx-auto w-full max-w-sm">
              <TripDetail key={selected} item={selectedItem} trip={selectedItem.trip} close={() => pick(null)} driverAction={driverAction} />
            </div>
          ) : null}
          {omitted ? <p role="status" className="px-4 pb-2 text-xs text-ink-secondary">{t.omitted}</p> : null}
          {!failed && <MapCredit geography={geography} />}
        </>
      )}
    </section>
  );
}

/** Keep the source next to the map without covering the cartography. */
export function MapCredit({ geography }: { geography?: RouteMapGeography }) {
  const { attribution, attributionHref } = geography ?? { attribution: config.map?.credit, attributionHref: config.map?.creditHref };
  if (typeof attribution !== "string" || !attribution.trim()) return null;
  const safeCredit = typeof attributionHref === "string" ? safeHref(attributionHref) : null;
  return (
    <footer className="shrink-0 px-4 py-1.5 text-right text-xs wrap-anywhere text-ink-secondary">
      {safeCredit ? <a href={safeCredit} target="_blank" rel="noopener noreferrer" className="hover:underline">{attribution}</a> : attribution}
    </footer>
  );
}

interface ViewportProps {
  scene: RouteScene;
  pick: (id: string | null) => void;
  failed: () => void;
  tracking?: boolean;
  driverAction?: RouteMapProps["driverAction"];
  children?: ReactNode;
  extraControl?: ReactNode;
}

/** Shared map lifecycle. Both figures use one WebGL context and the same real street map. */
export function MapViewport(props: ViewportProps) {
  const { scene, pick } = props;
  const host = useRef<HTMLDivElement>(null);
  const map = useRef<ReturnType<typeof mountRouteMap> | null>(null);
  const [ready, setReady] = useState(false);
  // Embedded galleries can change the root theme without calling the shell's setMode.
  const [dark, setDark] = useState(() => typeof document !== "undefined" && document.documentElement.classList.contains("dark"));
  useEffect(() => {
    const root = document.documentElement;
    const observer = new MutationObserver(() => setDark(root.classList.contains("dark")));
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);
  const latest = useRef(props);
  useLayoutEffect(() => { latest.current = props; });

  useEffect(() => {
    const container = host.current!;
    let active = true;
    const fail = () => { if (active) latest.current.failed(); };
    const timeout = window.setTimeout(fail, 10000);
    const loaded = () => {
      window.clearTimeout(timeout);
      if (active) setReady(true);
    };
    import("./route-map-gl").then(({ mountRouteMap }) => {
      if (active) map.current = mountRouteMap(container, latest.current.scene, (id) => latest.current.pick(id), loaded, fail);
    }).catch((error: unknown) => {
      console.warn("Map:", error);
      fail();
    });
    return () => {
      active = false;
      window.clearTimeout(timeout);
      map.current?.remove();
      map.current = null;
      setReady(false);
    };
  }, [dark]);

  useEffect(() => { map.current?.update(scene); }, [scene]);

  return (
    <div className="route-map-viewport relative isolate min-h-0 flex-1 overflow-hidden" data-look="glass" data-ready={ready}>
      <div ref={host} className={cn("size-full", !ready && "invisible")} />
      {props.tracking ? (
        <TripOverlay items={scene.items} selected={scene.focus} pick={pick} driverAction={props.driverAction} />
      ) : null}
      {props.children}
      {ready ? (
        <div data-overlay className={cn("absolute z-10 flex rounded-full bg-surface shadow-(--shadow-raised)", scene.operations ? "ops-zoom" : props.tracking ? "route-zoom" : "top-3 right-3")}>
          <IconButton size="sm" aria-label={t.zoomIn} onClick={() => map.current?.zoom(1)}><Plus /></IconButton>
          <IconButton size="sm" aria-label={t.zoomOut} onClick={() => map.current?.zoom(-1)}><Minus /></IconButton>
          <IconButton size="sm" aria-label={t.fit} onClick={() => scene.focus ? pick(null) : map.current?.fit()}><Locate /></IconButton>
          {props.extraControl}
        </div>
      ) : (
        <SkeletonGroup label={words.layout.loading} className="absolute inset-0">
          <Skeleton shape="block" height="100%" />
        </SkeletonGroup>
      )}
    </div>
  );
}
