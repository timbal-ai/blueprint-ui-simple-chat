import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { renderToStaticMarkup as render } from "react-dom/server";

import { OperationsMap, type OperationsSnapshot, type OperationsZone } from "@/house/figures/operations-map";
import { defaultLayers, observations, operationEvents, operationItems, replayRoutes, visibleItem } from "@/house/figures/operations-map-model";
import { mapGeography, type RouteMapRoute } from "@/house/figures/route-map-model";
import { words } from "@/house/locale";

const route: RouteMapRoute = { id: "journey", label: "Morning run", path: [[0, 0], [1, 0], [8, 0]], progress: 0.25 };
const current: OperationsSnapshot = {
  at: 3600000, routes: [route],
  points: [
    { id: "pump", label: "Pump", lng: 2, lat: 2 },
    { id: "yard", kind: "site", label: "Yard", lng: 2, lat: 3 },
    { id: "fault", kind: "incident", label: "Low pressure", lng: 1, lat: 3 },
  ],
};
const area: OperationsZone = { id: "service", label: "Service area", ring: [[0, 0], [2, 0], [2, 1]] };

describe("OperationsMap", () => {
  test("the latest reading wins, history stays ordered, distinct, finite and strictly earlier", () => {
    const earlier = { at: 10, points: current.points };
    expect(observations(current, [{ at: 12 }, { at: 10 }, earlier, { at: NaN }, { at: 1e18 }, { at: current.at }, { at: current.at + 1 }]))
      .toEqual([earlier, { at: 12 }, current]);
    expect(observations({ at: Infinity }, [earlier])).toEqual([]);
  });

  test("invalid, repeated and shared ids never create a second selectable item", () => {
    const data = operationItems({
      ...current, points: [{ id: "yard", label: "Bad", lng: Infinity, lat: 2 }, ...current.points!,
        { id: "yard", kind: "incident", label: "Duplicate", lng: 1, lat: 1 }],
    }, [area, area, { ...area, id: "yard" }, { ...area, id: "bad", ring: [[0, 0], [1, 0], [0, 0]] }]);
    expect(data.omitted).toBe(true);
    expect(data.points.map(({ layer }) => layer)).toEqual(["assets", "sites", "incidents"]);
    expect(data.zones).toHaveLength(1);
    expect(data.zones[0].path).toEqual([...area.ring, area.ring[0]]);
    expect(area.ring).toHaveLength(3);
    expect(visibleItem(data.points[1], { ...defaultLayers, sites: false })).toBe(false);
  });

  test("a replay follows path distance; revised paths, missing fixes and reversed progress never invent movement", () => {
    const { routes } = operationItems(current, []);
    const next = (change: Partial<RouteMapRoute>) => operationItems({ at: 7200000, routes: [{ ...route, progress: 0.75, ...change }] }, []).routes;
    const [mid] = replayRoutes(routes, next({}), 0.5);
    expect(mid.progress).toBe(0.5);
    expect(mid.split?.at).toEqual([4, 0]);
    expect(mid.split?.covered.at(-1)).toEqual(mid.split?.ahead[0]);
    for (const changed of [[], next({ path: [[0, 0], [2, 0], [8, 0]] }), next({ progress: 0.1 }), next({ id: "other" })]) {
      expect(replayRoutes(routes, changed, 0.5)[0]).toBe(routes[0]);
    }
    expect(routes[0].progress).toBe(0.25);
  });

  test("an incident cannot appear before its timestamp or when the target does not exist", () => {
    const { points } = operationItems(current, []);
    const event = { id: "e", targetId: "fault", at: 100, title: "Inspect the pump", alert: true };
    const second = { ...event, id: "f", at: 200 };
    const events = [event, { ...event, id: "lost", targetId: "unknown" }, second, second];
    expect(operationEvents(events, 99, points)).toEqual([]);
    expect(operationEvents(events, 100, points)).toEqual([event]);
    expect(operationEvents(events, 200, points)).toEqual([second, event]);
  });

  test("geography draws parks and buildings from local rings without passing through arbitrary style data", () => {
    const { features } = mapGeography({ parks: [area.ring], buildings: [area.ring, [[1, 99], [2, 1], [2, 2]]] });
    expect(features.map((feature) => feature.properties?.kind)).toEqual(["parks", "buildings"]);
    expect(features[0].geometry).toEqual({ type: "Polygon", coordinates: [[...area.ring, area.ring[0]]] });
  });

  test("a map of one kind of thing lists it at once; several are counted first, each opening its own list", () => {
    const sites = [{ id: "a", kind: "site" as const, label: "Yard", lng: 2, lat: 3, note: "4 orders" }, { id: "b", kind: "site" as const, label: "Quay", lng: 3, lat: 3 }];
    const directory = (points: typeof current.points) => render(<OperationsMap title="Network" snapshot={{ at: 1, points }} />).split("ops-directory-body")[1];
    const one = directory(sites);
    expect(one).toContain("4 orders");
    expect(one).toContain("Quay");
    expect(one).not.toContain(words.operations.sites);
    const several = directory(current.points);
    expect(several).toContain(words.operations.sites);
    expect(several).not.toContain("Low pressure");
  });

  test("a token reaches the map worked out by the browser: MapLibre refuses the layer of any other colour", () => {
    // The product's own colour is an `oklch(from …)`. Read raw, it took the whole map down in every new product.
    for (const file of readdirSync("src/house/figures").filter((name) => /map/.test(name) && /\.tsx?$/.test(name))) {
      expect(readFileSync(`src/house/figures/${file}`, "utf8"), file).not.toContain("getPropertyValue");
    }
  });

  test("ordinary site data needs neither a vehicle nor a timeline, an empty board mounts no renderer", () => {
    const empty = render(<OperationsMap title="Network" snapshot={{ at: 1 }} />);
    expect(empty).toContain(words.routeMap.empty);
    expect(empty).not.toContain("route-map-viewport");
    const markup = render(<OperationsMap title="Network" snapshot={{ at: 1, points: current.points }} focus="yard" onPick={() => { throw new Error("pick"); }} />);
    expect(markup).toContain("Yard");
    expect(markup).not.toContain('role="slider"');
    expect(markup).not.toContain("route-vehicle");
    expect(render(<OperationsMap title="Network" snapshot={current} history={[{ at: 0 }]} />)).toContain('role="slider"');
  });
});
