import { motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";

import { Building, Maximize, Minimize, TriangleAlert } from "@/house/icons";
import { words } from "@/house/locale";
import { DURATION_FAST, EASE_SMOOTH_OUT } from "@/lib/motion";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { IconButton } from "@/stacks/ui/icon-button";

import { MapCredit, MapViewport, type RouteMapGeography, type RouteMapProps } from "./route-map";
import { TripDetail } from "./route-map-detail";
import { mapGeography } from "./route-map-model";
import { TripMarker } from "./route-map-trips";
import {
  defaultLayers, operationEvents, operationItems, replayRoutes, visibleItem,
  type OperationsEvent, type OperationsLayer, type OperationsLayers, type OperationsSnapshot, type OperationsZone,
} from "./operations-map-model";
import { LocationDetail, OperationsDirectory, OperationsFeed, Playback, type BoardPanel } from "./operations-map-panels";
import { useOperationsClock } from "./use-operations-clock";
import "./operations-map.css";

export type { OperationsEvent, OperationsLayer, OperationsLayers, OperationsPoint, OperationsSnapshot, OperationsZone } from "./operations-map-model";

export type OperationsMapProps = {
  /** The area or network the operator is watching. */
  title: string;
  snapshot: OperationsSnapshot;
  /** Leave it out: the map brings the real streets. Only for ground no street map has (a yard, a port's berths). */
  geography?: RouteMapGeography;
  zones?: readonly OperationsZone[];
  events?: readonly OperationsEvent[];
  /** Earlier observations enable the scrubber. No history means no playback UI. */
  history?: readonly OperationsSnapshot[];
  defaultLayers?: Partial<OperationsLayers>;
  /** Provided only on the latest snapshot, never while inspecting history. */
  driverAction?: RouteMapProps["driverAction"];
  className?: string;
} & (
  | { focus?: undefined; onPick?: (id: string | null) => void }
  | { focus: string | null; onPick: (id: string | null) => void }
);

const none: never[] = [];
const t = words.operations;

/** One timeline for the whole board: the map, list, alerts and detail all read the same observation. */
export function OperationsMap({
  title, snapshot, geography, history = none, events = none, zones = none, defaultLayers: initial,
  focus, onPick, driverAction, className,
}: OperationsMapProps) {
  const { mode } = useTheme();
  const reduced = useReducedMotion();
  const root = useRef<HTMLElement>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [local, setLocal] = useState<string | null>(null);
  const [panel, setPanel] = useState<BoardPanel>(null);
  const [alerts, setAlerts] = useState(false);
  const [layers, setLayers] = useState(() => ({ ...defaultLayers, ...initial }));
  const clock = useOperationsClock(snapshot, history);
  const base = useMemo(() => mapGeography(geography), [geography]);
  const observed = useMemo(() => operationItems(clock.observation, zones), [clock.observation, zones]);
  const next = useMemo(() => operationItems(clock.next, none).routes, [clock.next]);
  const routes = useMemo(() => replayRoutes(observed.routes, next, clock.fraction), [observed.routes, next, clock.fraction]);
  const items = useMemo(() => [...routes, ...observed.points, ...observed.zones], [routes, observed]);
  const selected = items.find((item) => item.id === (focus === undefined ? local : focus) && visibleItem(item, layers));
  const selectedId = selected?.id ?? null;
  const scene = useMemo(() => ({
    items, focus: selectedId, geography: base,
    operations: { routes, points: observed.points, zones: observed.zones, layers, timeline: clock.timeline },
  }), [items, selectedId, base, routes, observed, layers, clock.timeline]);
  const markers = useMemo(() => operationEvents(events, clock.end, [...observed.routes, ...observed.points, ...observed.zones]),
    [events, clock.end, observed]);
  const feed = clock.latest ? markers : markers.filter((event) => event.at <= clock.now);
  const hasFeed = Array.isArray(events) && events.length > 0;
  const empty = !items.length;
  const hidden = !items.some((item) => visibleItem(item, layers)) && !(layers.density && observed.points.length);
  const trip = layers.vehicles && selected?.trip;

  useEffect(() => {
    const sync = () => setFullscreen(document.fullscreenElement === root.current);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);
  function pick(id: string | null) {
    setPanel(null);
    const target = items.find((item) => item.id === id);
    if (target && !layers[target.layer]) setLayers((before) => ({ ...before, [target.layer]: true }));
    if (id === selectedId) return;
    if (focus === undefined) setLocal(id);
    onPick?.(id);
  }
  function toggle(key: OperationsLayer) {
    const active = { ...layers, [key]: !layers[key] };
    setLayers(active);
    if (selected && !visibleItem(selected, active)) {
      if (focus === undefined) setLocal(null);
      onPick?.(null);
    }
  }
  function back() {
    const active = root.current?.querySelector<HTMLElement>(".ops-directory-head button[aria-expanded=true]");
    if (panel) setPanel(null);
    else pick(null);
    (active ?? root.current?.querySelector<HTMLElement>(".ops-directory-head button[aria-label]:not(.ops-compact)"))?.focus({ preventScroll: true });
  }

  const detail = selected && (
    <motion.div key={selected.id} className="ops-detail" initial={{ opacity: 0, x: reduced ? 0 : 24 }} animate={{ opacity: 1, x: 0 }}
      transition={{ duration: reduced ? 0 : DURATION_FAST, ease: EASE_SMOOTH_OUT }}>
      {trip ? (
        <TripDetail item={selected} trip={trip} close={() => pick(null)} driverAction={clock.latest ? driverAction : undefined} />
      ) : <LocationDetail item={selected} events={feed} close={() => pick(null)} />}
    </motion.div>
  );
  const tools = (
    <>
      <OperationsDirectory title={title} items={items} selected={selectedId} panel={panel} change={setPanel}
        layers={layers} toggle={toggle} choose={pick} clock={clock} hasFeed={hasFeed} />
      {hasFeed && (!selected || panel === "feed") && (
        <OperationsFeed items={items} events={feed} alerts={alerts} setAlerts={setAlerts} choose={pick} close={() => setPanel(null)} />
      )}
      {panel !== "feed" && detail}
      {clock.timeline && <Playback clock={clock} events={markers} />}
      {observed.omitted && <p className="ops-message glass-panel" role="status">{words.routeMap.omitted}</p>}
    </>
  );

  return (
    <section ref={root} aria-label={title} data-slot="operations-map" data-panel={panel ?? "none"} data-selected={trip ? "vehicle" : selected?.layer}
      data-timeline={clock.timeline} data-failed={failed} className={cn("ops-board relative isolate flex h-184 min-h-144 min-w-0 flex-col overflow-hidden rounded-(--r-card) bg-card text-ink shadow-(--shadow-surface)", className)}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || (!selected && !panel)) return;
        event.stopPropagation();
        back();
      }}>
      {empty ? (
        <>
          <p className="m-auto text-body text-ink-secondary" role="status">{observed.omitted ? words.routeMap.invalid : words.routeMap.empty}</p>
          {clock.timeline && <Playback clock={clock} events={[]} />}
        </>
      ) : failed ? (
        <div className="ops-fallback min-h-0 overflow-y-auto">
          <div className="ops-fallback-line flex items-center justify-between gap-2 border-b border-hairline px-4 py-2 text-body">
            <p role="status" className="text-ink-secondary">{t.unavailable}</p>
            <Button variant="secondary" size="sm" onClick={() => setFailed(false)}>{words.layout.retry}</Button>
          </div>
          {tools}
        </div>
      ) : (
        <MapViewport key={mode} scene={scene} pick={pick} failed={() => setFailed(true)}
          extraControl={typeof document !== "undefined" && document.fullscreenEnabled ? (
            <IconButton size="sm" aria-label={fullscreen ? t.collapse : t.expand}
              onClick={() => { void (fullscreen ? document.exitFullscreen() : root.current?.requestFullscreen())?.catch(() => undefined); }}>
              {fullscreen ? <Minimize /> : <Maximize />}
            </IconButton>
          ) : null}>
          <div className="ops-work-area" aria-hidden />
          <div className="route-trips ops-markers">
            {observed.points.map((point) => {
              if (!layers[point.layer] || (point.layer === "assets" && point.id !== selectedId)) return null;
              const Icon = point.layer === "sites" ? Building : point.layer === "incidents" ? TriangleAlert : BoxMarker;
              return (
                <IconButton key={point.id} aria-label={point.label} aria-pressed={point.id === selectedId} className="ops-pin"
                  data-ops-lng={point.path[0][0]} data-ops-lat={point.path[0][1]} data-layer={point.layer} data-hue={point.hue}
                  onClick={() => pick(point.id)}>
                  <Icon /><span aria-hidden>{point.label}</span>
                </IconButton>
              );
            })}
            {layers.vehicles && routes.map((item) => item.trip && (
              <TripMarker key={item.id} item={item} trip={item.trip} overview choose={pick} showDestination={item.id === selectedId} />
            ))}
            <span hidden aria-hidden className="ops-tooltip" />
          </div>
          {tools}
          {hidden && (
            <div className="ops-restore glass-panel flex flex-col items-center gap-2 p-3 text-body">
              {t.hidden}<Button size="sm" variant="secondary" onClick={() => setLayers(defaultLayers)}>{t.reset}</Button>
            </div>
          )}
        </MapViewport>
      )}
      {!empty && !failed && <MapCredit geography={geography} />}
    </section>
  );
}

function BoxMarker() {
  return <span className="size-3 rounded-full bg-(--hue)" />;
}
