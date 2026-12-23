import type { Feature, FeatureCollection } from "geojson";

import { num } from "@/house/format";
import { words } from "@/house/locale";

/** WGS84, in GeoJSON order. The map uses Web Mercator (up to ±85.051129°). */
export type RouteMapPosition = readonly [lng: number, lat: number];
export type RouteMapHue = "blue" | "violet" | "green" | "amber" | "rose" | "teal" | "grey";

/** Use a distinct id across both collections. A hue identifies a series, not a status. */
export interface RouteMapItem {
  id: string;
  label: string;
  hue?: RouteMapHue;
}

export interface RouteMapPoint extends RouteMapItem {
  lng: number;
  lat: number;
}

/** A snapshot supplied by the caller. Times are display strings in the trip's time zone. */
export interface RouteMapTrip {
  reference: string;
  driver: string;
  destination: string;
  originCode: string;
  destinationCode: string;
  departure: string;
  arrival: string;
  remainingMinutes: number;
  delayed: boolean;
  speed: number;
  unit: "mph" | "km/h";
  gear: "P" | "N" | "D" | "R";
  telemetry?: {
    engineF: number;
    normalF: readonly [number, number];
    fuelPercent: number;
    rangeMiles: number;
    pressurePsi: number;
    targetPsi: number;
    tyre: string;
    notified?: boolean;
    reply?: string;
  };
}

export interface RouteMapRoute extends RouteMapItem {
  /** At least two positions. Drawn as supplied, without snapping or asking a routing service. */
  path: readonly RouteMapPosition[];
  /** Optional names at the larger origin and the smaller destination. */
  from?: string;
  to?: string;
  /** Path indices of intermediate stops. A bend is not necessarily a stop. */
  stops?: readonly number[];
  /** Fraction of path distance covered (0–1). The remainder is dashed. */
  progress?: number;
  /** Optional live detail for a route with progress. The route label identifies the vehicle. */
  trip?: RouteMapTrip;
}

/** Local cartography, not a style or a URL. Land rings are closed automatically. */
export interface RouteMapGeography {
  /** Limit panning to a regional extract. Ignored if it would hide the supplied tracks. */
  bounds?: readonly [west: number, south: number, east: number, north: number];
  land?: readonly (readonly RouteMapPosition[])[];
  parks?: readonly (readonly RouteMapPosition[])[];
  buildings?: readonly (readonly RouteMapPosition[])[];
  rivers?: readonly (readonly RouteMapPosition[])[];
  roads?: readonly { path: readonly RouteMapPosition[]; major?: boolean }[];
  places?: readonly { lng: number; lat: number; label: string }[];
  /** Plain text shown directly below the map. */
  attribution?: string;
  /** Optional credit link. Never used to load the map. */
  attributionHref?: string;
}

const named = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;
const hues = new Set<RouteMapHue>(["blue", "violet", "green", "amber", "rose", "teal", "grey"]);
export const validPosition = (pair: RouteMapPosition) =>
  Array.isArray(pair) && pair.length === 2 && Number.isFinite(pair[0]) && Math.abs(pair[0]) <= 180 && Number.isFinite(pair[1]) && Math.abs(pair[1]) <= 85.051129;

export function position([lng, lat]: RouteMapPosition) {
  const wrapped = lng - 360 * Math.round(lng / 360);
  return words.routeMap.position(num(Math.abs(lat), 5), lat < 0, num(Math.abs(wrapped), 5), wrapped < 0);
}

/** Never join the two sides of a missing GPS fix, or draw the long way round the date line. */
function track(path: readonly RouteMapPosition[], minimum: number) {
  if (!Array.isArray(path) || path.length < minimum) return null;
  const result: [number, number][] = [];
  for (const pair of path) {
    if (!validPosition(pair)) return null;
    const [lng, lat] = pair;
    const previous = result.at(-1)?.[0] ?? lng;
    result.push([lng + 360 * Math.round((previous - lng) / 360), lat]);
  }
  return result;
}

function readTrip(value?: RouteMapTrip): RouteMapTrip | undefined {
  if (!value || ![value.reference, value.driver, value.destination, value.originCode, value.destinationCode, value.departure, value.arrival].every(named)
    || !Number.isFinite(value.speed) || value.speed < 0 || !Number.isFinite(value.remainingMinutes) || value.remainingMinutes < 0
    || typeof value.delayed !== "boolean" || !["mph", "km/h"].includes(value.unit) || !["P", "N", "D", "R"].includes(value.gear)) return;
  const data = value.telemetry;
  if (!data) return value;
  const valid = Array.isArray(data.normalF) && data.normalF.length === 2 && data.normalF[0] < data.normalF[1]
    && [...data.normalF, data.engineF, data.fuelPercent, data.rangeMiles, data.pressurePsi, data.targetPsi].every(Number.isFinite)
    && data.fuelPercent >= 0 && data.fuelPercent <= 100 && data.rangeMiles >= 0 && data.pressurePsi >= 0 && data.targetPsi > 0
    && named(data.tyre) && (data.reply === undefined || named(data.reply)) && (data.notified === undefined || typeof data.notified === "boolean");
  return valid ? value : { ...value, telemetry: undefined };
}

type Fix = [number, number];

/** Split on the drawn segment, including when the track crosses the antimeridian. */
export function splitTrack(path: Fix[], progress: number) {
  const lengths = path.slice(1).map(([x, y], i) => {
    const [lng, lat] = path[i];
    return Math.hypot((x - lng) * Math.cos((lat + y) * Math.PI / 360), y - lat);
  });
  const total = lengths.reduce((sum, d) => sum + d, 0);
  if (!total || !(progress >= 0 && progress <= 1)) return;
  let last = lengths.length - 1;
  while (!lengths[last]) last--;
  let remaining = progress * total;
  const mercator = (lat: number) => Math.asinh(Math.tan(lat * Math.PI / 180));
  for (let i = 0; i < lengths.length; i++) {
    const d = lengths[i];
    if (!d) continue;
    if (i < last && (remaining >= d || progress === 1)) {
      remaining -= d;
      continue;
    }
    const [x, y] = path[i], [lng, lat] = path[i + 1];
    const dy = mercator(lat) - mercator(y);
    const fraction = progress === 1 ? 1 : Math.min(1, remaining / d);
    const at: Fix = fraction === 0 ? path[i] : fraction === 1 ? path[i + 1]
      : [x + fraction * (lng - x), Math.atan(Math.sinh(mercator(y) + fraction * dy)) * 180 / Math.PI];
    return {
      at, angle: Math.atan2((lng - x) * Math.PI / 180, dy) * 180 / Math.PI,
      covered: progress === 0 ? [] : [...path.slice(0, fraction === 0 ? i : i + 1), at],
      ahead: progress === 1 ? [] : [at, ...path.slice(i + 1)],
    };
  }
}

export interface MapTrack extends RouteMapItem {
  path: Fix[];
  hue: RouteMapHue;
  from: string;
  to: string;
  stops: number[];
  progress?: number;
  split?: ReturnType<typeof splitTrack>;
  trip?: RouteMapTrip;
}

export function mapItems(routes: readonly RouteMapRoute[] = [], points: readonly RouteMapPoint[] = []) {
  const ids = new Set<string>();
  const items: MapTrack[] = [];
  let omitted = false;
  function add(item: RouteMapItem, path: Fix[] | null, route?: RouteMapRoute) {
    if (!path || !named(item?.id) || !named(item.label) || ids.has(item.id)) {
      omitted = true;
      return;
    }
    ids.add(item.id);
    const { from, to, stops, progress, trip } = route ?? {};
    const split = typeof progress === "number" && progress >= 0 && progress <= 1 ? splitTrack(path, progress) : undefined;
    const detail = split ? readTrip(trip) : undefined;
    const indices = Array.isArray(stops) ? [...new Set(stops.filter((i) => Number.isInteger(i) && i > 0 && i < path.length - 1))] : [];
    if ((progress !== undefined && !split) || (trip && (!detail || detail.telemetry !== trip.telemetry))
      || (stops !== undefined && (!Array.isArray(stops) || stops.length !== indices.length))) omitted = true;
    const hue = item.hue && hues.has(item.hue) ? item.hue : split ? "green" : "blue";
    items.push({
      id: item.id, label: item.label, hue, path, stops: indices, split, progress: split ? progress : undefined, trip: detail,
      from: route ? named(from) ? from : "" : item.label, to: named(to) ? to : "",
    });
  }
  if (Array.isArray(routes)) for (const route of routes) add(route, track(route?.path, 2), route);
  if (Array.isArray(points)) for (const point of points) add(point, track([[point?.lng, point?.lat]], 1));
  return { items, omitted: omitted || !Array.isArray(routes) || !Array.isArray(points) };
}

type Items = ReturnType<typeof mapItems>["items"];

/** Include every stop and every independent point, without a country-specific crop. */
export function mapBounds(items: Items): [number, number, number, number] | null {
  if (!items.length) return null;
  const start = items[0].path[0][0];
  let west = start, east = start, south = 90, north = -90;
  for (const { path } of items) {
    const shift = 360 * Math.round((start - path[0][0]) / 360);
    for (const [lng, lat] of path) {
      west = Math.min(west, lng + shift);
      east = Math.max(east, lng + shift);
      south = Math.min(south, lat);
      north = Math.max(north, lat);
    }
  }
  return [west, south, east, north];
}

/** One source for picking: a line and both of its stops always return the same id. */
export function mapFeatures(items: Items, focus: string | null, color: (hue: RouteMapHue) => string, overview = false): FeatureCollection {
  const features: Feature[] = [];
  const picked = items.find((item) => item.id === focus);
  for (const item of picked ? [...items.filter((entry) => entry !== picked), picked] : items) {
    const { id, path, hue, from, to, split, stops } = item;
    const properties = { id, color: color(hue), focus: item === picked, dim: Boolean((picked || overview && focus) && item !== picked) };
    const stop = (coordinates: number[], label: string, radius: number, halo = false) =>
      features.push({ type: "Feature", properties: { ...properties, label, radius, halo }, geometry: { type: "Point", coordinates } });
    if (path.length > 1) {
      const line = (coordinates: Fix[], ahead: boolean) => {
        if (coordinates.length) features.push({ type: "Feature", properties: { ...properties, ahead }, geometry: { type: "LineString", coordinates } });
      };
      line(split ? split.covered : path, false);
      if (split) {
        line(split.ahead, true);
        stop(split.at, "", 8, true);
      }
      for (const i of stops) stop(path[i], "", 6);
      stop(path.at(-1)!, overview || item.trip && item === picked ? "" : to, 7, Boolean(split) && (!overview || item === picked));
    }
    stop(path[0], overview || item.trip && item === picked ? "" : from, 7);
  }
  return { type: "FeatureCollection", features };
}

/** Rebuild only geometry and plain labels, never forward a source specification from data. */
export function mapGeography(geography?: RouteMapGeography): FeatureCollection {
  const features: Feature[] = [];
  for (const kind of ["land", "parks", "buildings"] as const) {
    const rings = geography?.[kind];
    if (!Array.isArray(rings)) continue;
    for (const ring of rings) {
      const path = track(ring, 3);
      if (!path) continue;
      if (path[0][0] !== path.at(-1)![0] || path[0][1] !== path.at(-1)![1]) path.push(path[0]);
      features.push({ type: "Feature", properties: { kind }, geometry: { type: "Polygon", coordinates: [path] } });
    }
  }
  for (const river of Array.isArray(geography?.rivers) ? geography.rivers : []) {
    const coordinates = track(river, 2);
    if (coordinates) features.push({ type: "Feature", properties: { kind: "river" }, geometry: { type: "LineString", coordinates } });
  }
  for (const road of Array.isArray(geography?.roads) ? geography.roads : []) {
    const coordinates = track(road?.path, 2);
    if (coordinates) features.push({ type: "Feature", properties: { kind: "road", major: road.major === true }, geometry: { type: "LineString", coordinates } });
  }
  for (const place of Array.isArray(geography?.places) ? geography.places : []) {
    const coordinates = [place?.lng, place?.lat] as const;
    if (validPosition(coordinates) && named(place?.label)) {
      features.push({ type: "Feature", properties: { label: place.label }, geometry: { type: "Point", coordinates: [...coordinates] } });
    }
  }
  const data: FeatureCollection = { type: "FeatureCollection", features };
  if (features.length && Array.isArray(geography?.bounds)) {
    const [west, south, east, north] = geography.bounds;
    if (validPosition([west, south]) && validPosition([east, north]) && west < east && south < north) data.bbox = [west, south, east, north];
  }
  return data;
}
