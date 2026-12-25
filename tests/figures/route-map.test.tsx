import { config } from "@/app/config";
import { STREETS, streetLayers } from "@/house/figures/map-streets";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";

import { RouteMap, type RouteMapPoint, type RouteMapRoute, type RouteMapTrip } from "@/house/figures/route-map";
import { mapBounds, mapFeatures, mapGeography, mapItems, position, splitTrack } from "@/house/figures/route-map-model";
import { words } from "@/house/locale";

const route: RouteMapRoute = {
  id: "sail", label: "Crossing", hue: "teal", from: "Pier A", to: "Pier B",
  path: [[-2, 43], [0, 45], [3, 44]],
};
const marker: RouteMapPoint = { id: "offshore", label: "Buoy", lng: -7, lat: 29, hue: "amber" };
const color = (hue: string) => `token:${hue}`;
const trip: RouteMapTrip = {
  reference: "Run A", driver: "Lee", destination: "Depot", originCode: "A", destinationCode: "B",
  departure: "10:00", arrival: "11:00", remainingMinutes: 14, delayed: false, speed: 59, unit: "km/h", gear: "D",
};

describe("RouteMap", () => {
  test("all fixes count for the frame, even an intermediate bend, a southern island and zero", () => {
    const { items, omitted } = mapItems([route], [marker]);
    expect(omitted).toBe(false);
    expect(mapBounds(items)).toEqual([-7, 29, 3, 45]);
    expect(mapBounds([items[0]])).toEqual([-2, 43, 3, 45]);
    expect(mapBounds([items[1]])).toEqual([-7, 29, -7, 29]);
    expect(mapBounds(mapItems([], [{ ...marker, lng: 0, lat: 0 }]).items)).toEqual([0, 0, 0, 0]);
    expect(mapBounds([])).toBeNull();
  });

  test("the selected line and both labelled stops share a pick id and draw above dimmed peers", () => {
    const { items } = mapItems([route], [marker]);
    const { features } = mapFeatures(items, route.id, color);
    expect(features.map(({ geometry }) => geometry.type)).toEqual(["Point", "LineString", "Point", "Point"]);
    expect(features[0].properties).toMatchObject({ id: marker.id, color: "token:amber", label: "Buoy", dim: true, focus: false });
    expect(features[1].geometry).toEqual({ type: "LineString", coordinates: route.path });
    for (const feature of features.slice(1)) {
      expect(feature.properties).toMatchObject({ id: route.id, color: "token:teal", focus: true, dim: false });
    }
    expect(features.slice(2).map(({ properties }) => properties?.label).sort()).toEqual(["Pier A", "Pier B"]);
    expect(mapFeatures(items, marker.id, color).features.at(-1)?.properties).toMatchObject({ id: marker.id, focus: true });
    expect(mapFeatures(items, "stale", color).features.every(({ properties }) => !properties?.dim && !properties?.focus)).toBe(true);
    expect(items[0].id).toBe(route.id);
  });

  test("bad readings never bridge a gap or displace a valid item; ids and colours are guarded", () => {
    const { items, omitted } = mapItems(
      [{ ...route, path: [[0, 1], [NaN, 2], [2, 3]] }, { ...route, path: [[1, 2]] }, route],
      [
        { ...marker, lng: Infinity }, { ...marker, lat: -90 }, { ...marker, lng: 181 },
        { ...marker, lat: "0" as unknown as number }, { ...marker, label: "" }, { ...marker, id: route.id },
        { ...marker, hue: "unexpected" as RouteMapPoint["hue"] },
      ],
    );
    expect(omitted).toBe(true);
    expect(items.map(({ id, hue }) => [id, hue])).toEqual([["sail", "teal"], ["offshore", "blue"]]);
  });

  test("a short crossing of the date line stays short, including a nearby loose marker", () => {
    const { items } = mapItems([{ ...route, path: [[179, 4], [-179, 2]] }], [{ ...marker, lng: -178, lat: 3 }]);
    expect(mapBounds(items)).toEqual([179, 2, 182, 4]);
    expect(position(items[0].path[1])).toBe(position([-179, 2]));
  });

  test("covered and remaining legs meet at one fix, not a percentage of the vertex count", () => {
    const { items, omitted } = mapItems([{ ...route, path: [[1, 0], [2, 0], [5, 0]], stops: [1], progress: 0.5, trip }]);
    expect(omitted).toBe(false);
    expect(items[0].split).toEqual({
      at: [3, 0], angle: 90, covered: [[1, 0], [2, 0], [3, 0]], ahead: [[3, 0], [5, 0]],
    });
    const { features } = mapFeatures(items, route.id, color);
    expect(features.filter((f) => f.geometry.type === "LineString").map((f) => f.properties?.ahead)).toEqual([false, true]);
    expect(features.filter((f) => f.geometry.type === "Point")).toHaveLength(4);
    expect(features.every((f) => f.properties?.id === route.id && f.properties.focus)).toBe(true);
    expect(mapItems([{ ...route, path: [[179, 0], [-179, 0]], progress: 0.5 }]).items[0].split?.at).toEqual([180, 0]);
  });

  test("no ghost legs at departure, arrival or repeated fixes; invalid progress preserves the plain route", () => {
    const fixes: [number, number][] = [[0, 0], [0, 0], [1, 0], [1, 2], [1, 2]];
    expect(splitTrack(fixes, 0)?.covered).toEqual([]);
    expect(splitTrack(fixes, 1)?.ahead).toEqual([]);
    expect(splitTrack(fixes, 1)?.at).toEqual([1, 2]);
    expect(splitTrack(fixes, 1 / 3)?.angle).toBe(0);
    expect(splitTrack([[0, 0], [0, 0]], 0.5)).toBeUndefined();
    const { items, omitted } = mapItems([{ ...route, progress: Infinity, trip, stops: [0, 1, 1, -2, 5] }]);
    expect(omitted).toBe(true);
    expect(items[0].stops).toEqual([1]);
    expect(items[0].trip).toBeUndefined();
    expect(items[0].split).toBeUndefined();
    expect(mapFeatures(items, route.id, color).features[0].geometry).toEqual({ type: "LineString", coordinates: route.path });
  });

  test("detail is optional, accessible, and only valid telemetry enables inspection", () => {
    const live = { ...route, trip, progress: 0.75 };
    const markup = render(<RouteMap label="Trips" routes={[live]} focus={route.id} onPick={() => { throw new Error("Unexpected pick"); }} />);
    expect(markup).toContain(words.routeMap.live);
    expect(markup).toContain('aria-valuenow="75"');
    expect(markup).toContain(trip.destination);
    expect(markup).not.toContain(words.routeMap.inspect);
    const telemetry = { engineF: 190, normalF: [173, 208] as const, fuelPercent: 38, rangeMiles: 48, pressurePsi: 43, targetPsi: 50, tyre: "Rear" };
    const checked = { ...live, trip: { ...trip, telemetry } };
    expect(render(<RouteMap label="Trips" routes={[checked]} focus={route.id} onPick={() => {}} />)).toContain(words.routeMap.inspect);
    expect(mapItems([{ ...live, trip: { ...trip, telemetry: { ...telemetry, targetPsi: 0 } } }]).items[0].trip?.telemetry).toBeUndefined();
    expect(mapItems([{ ...live, trip: { ...trip, speed: NaN } }]).items[0].trip).toBeUndefined();
  });

  test("roads are local geometry with a hierarchy, not arbitrary source or style data", () => {
    const roads = [{ path: route.path, major: true, url: "https://example.invalid" }, { path: [[0, 90], [1, 2]] as const }];
    const { features } = mapGeography({ roads });
    expect(features).toHaveLength(1);
    expect(features[0].properties).toEqual({ kind: "road", major: true });
    expect(features[0].geometry).toEqual({ type: "LineString", coordinates: route.path });
  });

  test("local cartography closes rings and copies only valid data, never style, source or URL fields", () => {
    const url = "https://example.invalid/tiles";
    const input = {
      bounds: [-10, -5, 10, 5], land: [[[0, 0], [0, 1], [1, 1]], [[0, 0], [0, 90], [1, 1]]],
      rivers: [[[1, 0], [0, 1]]], places: [{ lng: 0, lat: 1, label: "Harbour", url }], glyphs: url, sources: { tiles: [url] },
    } as const;
    const data = mapGeography(input);
    expect(data.bbox).toEqual(input.bounds);
    expect(data.features.map(({ geometry }) => geometry.type)).toEqual(["Polygon", "LineString", "Point"]);
    expect(data.features[0].geometry).toEqual({ type: "Polygon", coordinates: [[[0, 0], [0, 1], [1, 1], [0, 0]]] });
    expect(input.land[0]).toHaveLength(3);
    expect(JSON.stringify(data)).not.toContain(url);
    expect(mapGeography({ ...input, bounds: [10, 0, 0, 10] }).bbox).toBeUndefined();
  });

  test("a map without its own ground is the real one: every layer reads the street tiles, and their credit shows", () => {
    const { ground, names } = streetLayers((name) => `var(--${name})`);
    expect([...ground, ...names].every((layer) => "source" in layer && layer.source === STREETS && layer["source-layer"])).toBe(true);
    expect(new Set([...ground, ...names].map(({ id }) => id)).size).toBe(ground.length + names.length);
    expect(JSON.stringify([ground, names])).not.toMatch(/#[0-9a-f]{3,8}|https?:/i);
    // The street source is the test's own: a product may name another one, or none.
    const own = config.map;
    try {
      config.map = { tiles: "https://tiles.test/planet", credit: "Street credit", creditHref: "https://tiles.test/credit" };
      expect(render(<RouteMap label="Fleet" points={[{ ...marker }]} />)).toContain("Street credit");
      expect(render(<RouteMap label="Yard" points={[{ ...marker }]} geography={{ attribution: "Our own plan" }} />)).not.toContain("Street credit");
      config.map = null;
      expect(render(<RouteMap label="Fleet" points={[{ ...marker }]} />)).toContain(marker.label);
    } finally {
      config.map = own;
    }
  });

  test("before the renderer loads, the legend exposes routes, coordinates and selection without acting", () => {
    const markup = render(
      <RouteMap label="Crossings" routes={[route]} points={[{ ...marker, label: "<b>weather</b>" }]} focus={marker.id}
        onPick={() => { throw new Error("Unexpected pick"); }} />,
    );
    expect(markup).toContain('aria-label="Crossings"');
    expect(markup.match(/aria-pressed="true"/g)).toHaveLength(1);
    expect(markup.match(/aria-pressed="false"/g)).toHaveLength(1);
    expect(markup).toContain(position([marker.lng, marker.lat]));
    expect(markup).toContain(position(route.path[0]));
    expect(markup).toContain(position(route.path.at(-1)!));
    expect(markup).toContain("&lt;b&gt;weather&lt;/b&gt;");
    expect(markup).not.toContain("<canvas");
  });

  test("empty and invalid input have different messages and no map to mount", () => {
    const empty = render(<RouteMap label="Sites" />);
    const invalid = render(<RouteMap label="Sites" points={[{ ...marker, lat: NaN }]} />);
    expect(empty).toContain(words.routeMap.empty);
    expect(invalid).toContain(words.routeMap.invalid);
    expect(empty + invalid).not.toContain("route-map-viewport");
  });
});
