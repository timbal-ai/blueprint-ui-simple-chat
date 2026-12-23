import { mapItems, splitTrack, validPosition, type MapTrack, type RouteMapItem, type RouteMapPoint, type RouteMapPosition, type RouteMapRoute } from "./route-map-model";

export interface OperationsPoint extends RouteMapPoint {
  kind?: "site" | "asset" | "incident";
  note?: string;
}

export interface OperationsZone extends RouteMapItem {
  /** Outer boundary in GeoJSON order. The last coordinate need not repeat the first. */
  ring: readonly RouteMapPosition[];
  note?: string;
}

export interface OperationsEvent {
  id: string;
  /** Id of a point, zone or route in this board. */
  targetId: string;
  title: string;
  /** UTC epoch milliseconds, as on a snapshot. */
  at: number;
  alert?: boolean;
}

/** A full observation, not a patch. The host replaces it when its feed changes. */
export interface OperationsSnapshot {
  at: number;
  routes?: readonly RouteMapRoute[];
  points?: readonly OperationsPoint[];
}

export const layerKeys = ["vehicles", "routes", "sites", "assets", "incidents", "zones", "density"] as const;
export type OperationsLayer = typeof layerKeys[number];
export type OperationsLayers = Record<OperationsLayer, boolean>;
export type OperationItem = MapTrack & { layer: Exclude<OperationsLayer, "density">; note?: string };
export interface OperationsScene {
  points: OperationItem[];
  zones: OperationItem[];
  routes: OperationItem[];
  layers: OperationsLayers;
  timeline: boolean;
}

export const defaultLayers: OperationsLayers = {
  vehicles: true, routes: true, sites: true, assets: true, incidents: true, zones: true, density: false,
};
const named = (value: unknown): value is string => typeof value === "string" && Boolean(value.trim());
export const validInstant = (value: number) => Number.isSafeInteger(value) && Math.abs(value) <= 8.64e15;

export function observations(snapshot: OperationsSnapshot, history: readonly OperationsSnapshot[]) {
  if (!validInstant(snapshot?.at)) return [];
  const times = new Map<number, OperationsSnapshot>();
  if (Array.isArray(history)) {
    for (const frame of history) {
      if (validInstant(frame?.at) && frame.at < snapshot.at) times.set(frame.at, frame);
    }
  }
  return [...times.values()].sort((a, b) => a.at - b.at).concat(snapshot);
}

/** Keep ids unique across every pick surface. Only assets cluster; a site or alarm stays distinct. */
export function operationItems(snapshot: OperationsSnapshot | undefined, zones: readonly OperationsZone[]) {
  const routes: OperationItem[] = [], points: OperationItem[] = [], areas: OperationItem[] = [];
  if (!snapshot || !validInstant(snapshot.at)) return { routes, points, zones: areas, omitted: true };
  const result = mapItems(snapshot.routes, snapshot.points);
  let omitted = result.omitted || !Array.isArray(zones);
  const pointInfo = new Map<string, OperationsPoint>();
  if (Array.isArray(snapshot.points)) {
    for (const point of snapshot.points) {
      if (!pointInfo.has(point?.id) && validPosition([point?.lng, point?.lat]) && named(point.label)) pointInfo.set(point.id, point);
    }
  }
  const ids = new Set(result.items.map(({ id }) => id));
  for (const item of result.items) {
    if (item.path.length > 1) {
      routes.push({ ...item, layer: item.trip ? "vehicles" : "routes" });
      continue;
    }
    const info = pointInfo.get(item.id);
    const layer = info?.kind === "site" ? "sites" : info?.kind === "incident" ? "incidents" : "assets";
    points.push({ ...item, layer, hue: layer === "incidents" ? "rose" : item.hue, note: named(info?.note) ? info.note : undefined });
  }
  if (Array.isArray(zones)) for (const zone of zones) {
    const item = mapItems([{ id: zone?.id, label: zone?.label, path: zone?.ring, hue: zone?.hue }]).items[0];
    if (!item || ids.has(item.id) || new Set(item.path.map(String)).size < 3) {
      omitted = true;
      continue;
    }
    ids.add(item.id);
    if (String(item.path[0]) !== String(item.path.at(-1))) item.path.push(item.path[0]);
    areas.push({ ...item, layer: "zones", note: named(zone.note) ? zone.note : undefined });
  }
  return { points, zones: areas, routes, omitted };
}

/** Only interpolate distance along an unchanged track. Never infer a shortcut between GPS fixes. */
export function replayRoutes(routes: OperationItem[], next: OperationItem[], fraction: number): OperationItem[] {
  if (!Number.isFinite(fraction) || fraction <= 0 || !next.length) return routes;
  const byId = new Map(next.map((route) => [route.id, route]));
  return routes.map((item) => {
    const end = byId.get(item.id);
    if (!end || item.progress === undefined || end.progress === undefined || end.progress < item.progress ||
      item.path.length !== end.path.length || item.path.some(([x, y], i) => end.path[i][0] !== x || end.path[i][1] !== y)) return item;
    const progress = item.progress + (end.progress - item.progress) * Math.min(fraction, 1);
    return { ...item, progress, split: splitTrack(item.path, progress) };
  });
}

export function operationEvents(events: readonly OperationsEvent[], at: number, items: OperationItem[]) {
  if (!Array.isArray(events)) return [];
  const ids = new Set(items.map(({ id }) => id));
  const seen = new Set<string>();
  return events.filter((entry) => {
    if (!validInstant(entry?.at) || entry.at > at || !ids.has(entry.targetId) || !named(entry.title) ||
      !named(entry.id) || seen.has(entry.id) || (entry.alert !== undefined && typeof entry.alert !== "boolean")) return false;
    seen.add(entry.id);
    return true;
  }).sort((a, b) => b.at - a.at);
}

export function visibleItem(item: OperationItem, layers: OperationsLayers) {
  return layers[item.layer] || (item.layer === "vehicles" && layers.routes);
}
