import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { GeoJSONSource, Map as MapLibreMap, Marker } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

import "@/blocks/place-map/place-map.css";
import type { Place } from "@/blocks/place-map/place";
import type { BlockStateProps } from "@/blocks/state";
import { mapConfig } from "@/config";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { DURATION_FAST } from "@/lib/motion";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { Button } from "@/ui/button";
import { Minus, Plus } from "@/ui/icons";
import { Skeleton } from "@/ui/skeleton";
import { ErrorState } from "@/ui/state";

export interface PlaceMapProps extends BlockStateProps {
  /** Accessible name of the map: what is on it ("Today's stops"). */
  label: string;
  places: Place[];
  /** The place picked, here or in the `PlaceList` beside it. */
  selectedId?: string | null;
  /** A marker was pressed (its id), or the map around them (null). */
  onSelect?: (id: string | null) => void;
  /** A line through these points, in order, as `[lat, lng]`: a route, a boundary. */
  route?: [number, number][];
  /** What the card over the picked marker shows. Defaults to its label and detail. */
  renderPopup?: (place: Place) => ReactNode;
  /** A MapLibre style URL for this map only. Leave it out to use the app's map configuration. */
  styleUrl?: string;
  className?: string;
}

const ROUTE = "place-map-route";
/** The view with nothing to show: the whole world. */
const WORLD = { center: [8, 24] as [number, number], zoom: 1.2 };

function resolveStyle(mode: "light" | "dark", override?: string) {
  const url = override ?? (mode === "dark" ? mapConfig.darkStyleUrl : mapConfig.lightStyleUrl);
  if (!url.includes("{key}")) return { url };
  if (!mapConfig.apiKey) return { missingKey: true as const };
  return { url: url.replace("{key}", encodeURIComponent(mapConfig.apiKey)) };
}

/**
 * Place things on a map and pick one: a marker per place, coloured by its
 * state, with a card over the picked one. Pair it with `PlaceList` through
 * the same `selectedId`. The map library loads only when the block is on
 * screen, the style follows the theme, and it fills its container.
 *
 * @avoid Places nobody needs to see in space (a table of branches with a city
 *   column): that is `DataTable`. Decoration: a map earns its room only when
 *   distance or position changes a decision.
 * @example
 * <PlaceMap
 *   label="Today's stops"
 *   places={stops.map((stop) => ({ id: stop.id, lat: stop.lat, lng: stop.lng, label: stop.customer, detail: stop.address }))}
 *   selectedId={stopId}
 *   onSelect={setStopId}
 *   route={stops.map((stop) => [stop.lat, stop.lng])}
 * />
 */
export function PlaceMap({ label, places, selectedId, onSelect, route, renderPopup, styleUrl, loading, error, empty, className }: PlaceMapProps) {
  const { mode } = useTheme();
  const reduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef(new Map<string, Marker>());
  const [ready, setReady] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [nodes, setNodes] = useState<Record<string, HTMLElement>>({});

  const style = resolveStyle(mode, styleUrl);
  const styleTarget = "url" in style ? style.url : null;
  const blocked = Boolean(error) || !styleTarget;

  // The latest props, for the map's own event handlers.
  const latest = useRef({ places, route, onSelect });
  useEffect(() => {
    latest.current = { places, route, onSelect };
  });

  const drawRoute = (map: MapLibreMap) => {
    const points = latest.current.route ?? [];
    const data = { type: "Feature" as const, properties: {}, geometry: { type: "LineString" as const, coordinates: points.map(([lat, lng]) => [lng, lat]) } };
    const source = map.getSource<GeoJSONSource>(ROUTE);
    if (source) return source.setData(data);
    map.addSource(ROUTE, { type: "geojson", data });
    // MapLibre paints with literal colours, so the accent is read from the theme at draw time.
    const accent = getComputedStyle(map.getContainer()).getPropertyValue("--brand").trim();
    map.addLayer({ id: ROUTE, type: "line", source: ROUTE, layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": accent, "line-width": 3, "line-opacity": 0.85 } });
  };

  const fitToPlaces = (map: MapLibreMap, animate: boolean) => {
    const points = latest.current.places;
    if (points.length === 0) return map.jumpTo(WORLD);
    if (points.length === 1) return map.jumpTo({ center: [points[0].lng, points[0].lat], zoom: 13 });
    const lngs = points.map((place) => place.lng);
    const lats = points.map((place) => place.lat);
    map.fitBounds(
      [
        [Math.min(...lngs), Math.min(...lats)],
        [Math.max(...lngs), Math.max(...lats)],
      ],
      { padding: 56, maxZoom: 15, duration: animate ? DURATION_FAST * 1000 : 0 },
    );
  };

  // The map itself: made once per attempt, removed on the way out.
  useEffect(() => {
    const container = containerRef.current;
    if (!container || blocked || !styleTarget) return;
    let cancelled = false;
    let map: MapLibreMap | null = null;
    let observer: ResizeObserver | null = null;
    const markers = markersRef.current;

    import("maplibre-gl")
      .then(({ default: maplibre }) => {
        if (cancelled) return;
        map = new maplibre.Map({
          container,
          style: styleTarget,
          ...WORLD,
          attributionControl: { compact: true },
          dragRotate: false,
          pitchWithRotate: false,
          touchPitch: false,
        });
        map.touchZoomRotate.disableRotation();
        map.keyboard.disableRotation();
        mapRef.current = map;
        const created = map;
        created.on("load", () => {
          if (cancelled) return;
          fitToPlaces(created, false);
          setReady(true);
        });
        created.on("style.load", () => drawRoute(created));
        created.on("click", () => latest.current.onSelect?.(null));
        created.on("error", (event) => {
          console.error("[place-map]", event.error);
          // A tile that fails after the map is up is a gap, not a broken map.
          if (!created.loaded()) setFailure("The map could not be loaded. Check the connection and try again.");
        });
        observer = new ResizeObserver(() => created.resize());
        observer.observe(container);
      })
      .catch((reason: unknown) => {
        console.error("[place-map] could not start", reason);
        if (!cancelled) setFailure("The map could not start in this browser.");
      });

    return () => {
      cancelled = true;
      observer?.disconnect();
      for (const marker of markers.values()) marker.remove();
      markers.clear();
      map?.remove();
      mapRef.current = null;
      setReady(false);
      setNodes({});
    };
    // The style is swapped in place by the effect below; a new map is only for a retry.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt, blocked]);

  // The theme changed: swap the style, keep the view.
  useEffect(() => {
    if (ready && styleTarget) mapRef.current?.setStyle(styleTarget);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [styleTarget]);

  // One DOM marker per place; React draws into each through a portal.
  const signature = places.map((place) => `${place.id}:${place.lat}:${place.lng}`).join("|");
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    let cancelled = false;
    import("maplibre-gl").then(({ default: maplibre }) => {
      if (cancelled) return;
      const markers = markersRef.current;
      const keep = new Set(places.map((place) => place.id));
      for (const [id, marker] of markers) {
        if (keep.has(id)) continue;
        marker.remove();
        markers.delete(id);
      }
      for (const place of places) {
        const existing = markers.get(place.id);
        if (existing) existing.setLngLat([place.lng, place.lat]);
        else markers.set(place.id, new maplibre.Marker({ element: document.createElement("div") }).setLngLat([place.lng, place.lat]).addTo(map));
      }
      setNodes(Object.fromEntries([...markers].map(([id, marker]) => [id, marker.getElement()])));
      fitToPlaces(map, false);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, signature]);

  const routeSignature = (route ?? []).map((point) => point.join(",")).join("|");
  useEffect(() => {
    const map = mapRef.current;
    if (ready && map?.isStyleLoaded()) drawRoute(map);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, routeSignature]);

  // Bring the picked place into view and above its neighbours.
  useEffect(() => {
    const map = mapRef.current;
    for (const [id, marker] of markersRef.current) marker.getElement().classList.toggle("z-10", id === selectedId);
    const place = places.find((candidate) => candidate.id === selectedId);
    if (!ready || !map || !place) return;
    if (map.getBounds().contains([place.lng, place.lat])) return;
    map.easeTo({ center: [place.lng, place.lat], duration: reduceMotion ? 0 : DURATION_FAST * 1000 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, ready, nodes]);

  const problem = error ?? (!styleTarget ? { message: "The map needs a key: set VITE_MAP_API_KEY." } : failure ? { message: failure, onRetry: () => { setFailure(null); setAttempt((count) => count + 1); } } : null);

  return (
    <section data-slot="place-map" aria-label={label} className={cn("relative isolate min-h-0 flex-1 overflow-hidden rounded-xl border border-table-border bg-surface-sunken", className)}>
      {/* MapLibre makes its container `position: relative`, so the frame that fills the block is one level up. */}
      <div className="absolute inset-0">
        <div ref={containerRef} className="size-full" />
      </div>
      {Object.entries(nodes).map(([id, node]) => {
        const place = places.find((candidate) => candidate.id === id);
        if (!place) return null;
        const selected = id === selectedId;
        return createPortal(
          <div data-tone={place.tone ?? "info"} className="relative flex items-center justify-center">
            <button
              type="button"
              aria-label={place.detail ? `${place.label}, ${place.detail}` : place.label}
              aria-pressed={selected}
              onClick={(event) => {
                event.stopPropagation();
                onSelect?.(id);
              }}
              className="flex size-7 items-center justify-center rounded-full outline-none focus-visible:shadow-(--shadow-focus)"
            >
              <span
                className={cn(
                  "rounded-full bg-tone-dot shadow-(--shadow-surface) ring-2 ring-card transition-[width,height] duration-(--duration-quick) ease-(--ease-smooth-out)",
                  selected ? "size-4.5" : "size-3",
                )}
              />
            </button>
            {selected ? (
              <div className="pointer-events-none absolute bottom-full mb-1 w-max max-w-56 rounded-lg bg-popover px-2.5 py-1.5 text-sm text-popover-foreground shadow-(--shadow-menu)">
                {renderPopup ? (
                  renderPopup(place)
                ) : (
                  <>
                    <p className="truncate font-medium text-ink">{place.label}</p>
                    {place.detail ? <p className="truncate text-ink-tertiary">{place.detail}</p> : null}
                  </>
                )}
              </div>
            ) : null}
          </div>,
          node,
          id,
        );
      })}

      {problem ? (
        <div className="absolute inset-0 z-20 flex flex-col justify-center bg-card">
          <ErrorState message={problem.message} onRetry={problem.onRetry} />
        </div>
      ) : loading || !ready ? (
        <div aria-busy="true" data-pending={loading ? undefined : ""} className="absolute inset-0 z-20 bg-card p-2">
          <span className="sr-only">Loading</span>
          <Skeleton className="size-full rounded-lg" />
        </div>
      ) : (
        <>
          <div className="absolute top-2 right-2 z-10 flex flex-col gap-1">
            <Button size="sm" iconOnly aria-label="Zoom in" onClick={() => mapRef.current?.zoomIn({ duration: reduceMotion ? 0 : DURATION_FAST * 1000 })}>
              <Plus />
            </Button>
            <Button size="sm" iconOnly aria-label="Zoom out" onClick={() => mapRef.current?.zoomOut({ duration: reduceMotion ? 0 : DURATION_FAST * 1000 })}>
              <Minus />
            </Button>
          </div>
          {places.length === 0 ? (
            <p className="absolute top-2 left-2 z-10 rounded-lg bg-popover px-2.5 py-1.5 text-sm text-ink-secondary shadow-(--shadow-surface)">
              {empty?.title ?? "No places to show"}
            </p>
          ) : null}
        </>
      )}
    </section>
  );
}
