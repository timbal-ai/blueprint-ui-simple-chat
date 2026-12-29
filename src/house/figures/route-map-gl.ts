import type { FeatureCollection } from "geojson";
import maplibregl, { type ExpressionSpecification, type GeoJSONSource, type LineLayerSpecification, type Map as GLMap, type StyleSpecification } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

import { config } from "@/app/config";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import { mapPaint } from "./map-paint";
import { addOperations } from "./operations-map-gl";
import type { OperationsScene } from "./operations-map-model";
import { STREETS, streetLayers } from "./map-streets";
import { mapBounds, mapFeatures, type MapTrack } from "./route-map-model";

export interface RouteScene {
  items: MapTrack[];
  focus: string | null;
  geography: FeatureCollection;
  operations?: OperationsScene;
}

/**
 * Real streets under the page's own shapes, unless the page brings its own ground. No sprites or glyph
 * service: with no glyphs URL MapLibre draws the system face locally.
 */
function mapStyle(token: (name: string) => string, board: boolean, tiles?: string): StyleSpecification {
  const streets = tiles ? streetLayers(token) : { ground: [], names: [] };
  const source = () => ({ type: "geojson" as const, data: { type: "FeatureCollection" as const, features: [] } });
  const round = { "line-cap": "round", "line-join": "round" } as const;
  const text = { "text-font": ["system-ui", "Inter"], "text-size": 12, "text-field": ["get", "label"] as ["get", string] };
  const halo = { "text-halo-color": token("card"), "text-halo-width": 1.5 };
  const route: LineLayerSpecification["paint"] = {
    "line-color": ["get", "color"], "line-width": ["case", ["get", "focus"], 6.5, 4],
    "line-opacity": ["case", ["get", "dim"], 0.22, 1],
  };
  const opacity: ExpressionSpecification = ["case", ["get", "dim"], 0.28, 1];
  return {
    version: 8,
    sources: { ...(tiles ? { [STREETS]: { type: "vector", url: tiles } } : null), geography: { ...source(), generateId: true }, tracks: source(), taken: source() },
    layers: [
      { id: "water", type: "background", paint: { "background-color": token(tiles ? "route-land" : "route-map-water") } },
      ...streets.ground,
      {
        id: "land", type: "fill", source: "geography", filter: ["==", "kind", "land"],
        paint: { "fill-color": token("route-land") },
      },
      {
        id: "parks", type: "fill", source: "geography", filter: ["==", "kind", "parks"],
        paint: { "fill-color": token("route-park") },
      },
      {
        id: "buildings", type: "fill", source: "geography", filter: ["==", "kind", "buildings"],
        paint: { "fill-color": token("route-building"), "fill-opacity": ["interpolate", ["linear"], ["zoom"], 11, 0.25, 15, 0.9] },
      },
      {
        id: "guides", type: "line", source: "geography", filter: ["all", ["==", "$type", "LineString"], ["!has", "kind"]], layout: round,
        paint: { "line-color": token("icon-muted"), "line-opacity": 0.32, "line-width": 1 },
      },
      {
        id: "rivers", type: "line", source: "geography", filter: ["==", "kind", "river"], layout: round,
        paint: { "line-color": token("route-map-water"), "line-width": ["interpolate", ["linear"], ["zoom"], 6, 1, 14, 3.5] },
      },
      {
        id: "roads", type: "line", source: "geography", filter: ["==", "kind", "road"], layout: round,
        paint: {
          "line-color": token("route-road"), "line-opacity": ["case", ["get", "major"], 1, 0.78],
          "line-width": board
            ? ["interpolate", ["linear"], ["zoom"], 10, ["case", ["get", "major"], 0.95, 0.15], 13, ["case", ["get", "major"], 2.8, 1.05], 16, ["case", ["get", "major"], 9, 4]]
            : ["interpolate", ["linear"], ["zoom"], 9, ["case", ["get", "major"], 2, 1], 14, ["case", ["get", "major"], 7, 3], 17, 14],
        },
      },
      {
        id: "places", type: "symbol", source: "geography", filter: ["==", "$type", "Point"],
        layout: { ...text, "text-padding": board ? 14 : 5 }, paint: { "text-color": token("route-place"), ...halo },
      },
      ...streets.names,
      {
        id: "casing", type: "line", source: "tracks", layout: round,
        paint: {
          "line-color": token("card"), "line-width": ["case", ["get", "focus"], 11, 8],
          "line-opacity": ["case", ["get", "dim"], 0.3, 1],
        },
      },
      {
        id: "routes", type: "line", source: "tracks", filter: ["==", "ahead", false], layout: round, paint: route,
      },
      {
        id: "ahead", type: "line", source: "tracks", filter: ["==", "ahead", true],
        layout: { "line-cap": "butt", "line-join": "round" }, paint: { ...route, "line-dasharray": [0.9, 0.85] },
      },
      {
        id: "halo", type: "circle", source: "tracks", filter: ["==", "halo", true],
        paint: { "circle-color": ["get", "color"], "circle-radius": 16, "circle-opacity": ["case", ["get", "dim"], 0.06, 0.26] },
      },
      {
        id: "stops", type: "circle", source: "tracks", filter: ["==", "$type", "Point"],
        paint: {
          "circle-color": ["get", "color"], "circle-radius": ["+", ["get", "radius"], ["case", ["get", "focus"], 1.5, board ? -2 : 0]],
          "circle-stroke-color": token("card"), "circle-stroke-width": 2.5,
          "circle-opacity": opacity, "circle-stroke-opacity": opacity,
        },
      },
      {
        id: "centres", type: "circle", source: "tracks", filter: ["==", "$type", "Point"],
        paint: { "circle-color": token("card"), "circle-radius": ["case", ["get", "focus"], 3.5, 2.5], "circle-opacity": opacity },
      },
      {
        id: "names", type: "symbol", source: "tracks", filter: ["all", ["==", "$type", "Point"], ["!=", "label", ""]],
        layout: { ...text, "text-size": 13, "text-variable-anchor": ["bottom", "top", "right", "left"], "text-radial-offset": 1.15 },
        paint: { ...halo, "text-color": token("ink"), "text-opacity": ["case", ["get", "dim"], 0.55, 1] },
      },
      // Where a marker stands no name is written: this one is placed first and is never seen.
      { id: "taken", type: "symbol", source: "taken", layout: { "text-font": ["system-ui", "Inter"], "text-field": "██", "text-size": 20, "text-allow-overlap": true }, paint: { "text-opacity": 0 } },
    ],
  };
}

/** When there is no basemap, show actual meridians and parallels, not invented surroundings. */
function coordinateGrid(map: GLMap): FeatureCollection {
  const { clientWidth: width, clientHeight: height } = map.getContainer();
  const data: FeatureCollection = { type: "FeatureCollection", features: [] };
  if (!width || !height) return data;
  const { lng: west, lat: north } = map.unproject([0, 0]);
  const { lng: east, lat: south } = map.unproject([width, height]);
  const step = 10 ** Math.floor(Math.log10((east - west) * 120 / width));
  const gap = [step, step * 2, step * 5, step * 10].find((n) => n * width / (east - west) >= 72);
  if (!gap || !Number.isFinite(gap)) return data;
  function line(start: number[], end: number[], label: string, at: number[]) {
    data.features.push({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: [start, end] } });
    const { x, y } = map.project([at[0], at[1]]);
    if (x < 30 || x > width - 30 || y < 12 || y > height - 36 || (y < 66 && x > width - 174)) return;
    data.features.push({ type: "Feature", properties: { label }, geometry: { type: "Point", coordinates: at } });
  }
  const inset = map.unproject([40, 16]);
  for (let x = Math.ceil(west / gap) * gap; x <= east; x += gap) {
    line([x, south], [x, north], `${num(x - 360 * Math.round(x / 360), 5)}°`, [x, inset.lat]);
  }
  for (let y = Math.ceil(south / gap) * gap; y <= north; y += gap) {
    line([west, y], [east, y], `${num(y, 5)}°`, [inset.lng, y]);
  }
  return data;
}

export function mountRouteMap(container: HTMLElement, initial: RouteScene, pick: (id: string | null) => void, ready: () => void, failed: () => void) {
  // A failed Map constructor cannot be removed. Probe before it registers any handlers.
  const probe = document.createElement("canvas");
  const context = probe.getContext("webgl2") ?? probe.getContext("webgl");
  if (!context) throw new Error("WebGL");
  context.getExtension("WEBGL_lose_context")?.loseContext();
  const token = mapPaint(container);
  const tiles = initial.geography.features.length ? undefined : config.map?.tiles;
  const map = new maplibregl.Map({
    container,
    // Only the street map leaves for the network: a style, a sprite or an address from data never does.
    transformRequest: (url) => {
      if (tiles && new URL(url, window.location.href).origin === new URL(tiles).origin) return { url };
      throw new Error("RouteMap: URL");
    },
    attributionControl: false,
    dragRotate: false, touchPitch: false, pitchWithRotate: false, trackResize: false, fadeDuration: 0,
    cooperativeGestures: true,
    locale: words.routeMap.controls,
  });
  let scene = initial;
  let operations: ReturnType<typeof addOperations> | undefined;
  let loaded = false;
  // Without its tiles the map is still a map: the coordinate grid stands in and the rest works.
  let streets = Boolean(tiles);
  let arrived = false;
  let frame = "";
  let region: FeatureCollection["bbox"] | null = null;
  const viewport = container.parentElement!;
  const current = () => scene.items.find(({ id }) => id === scene.focus);
  // The CSS grid reserves the usable part of the map even with the copilot docked.
  const workArea = () => {
    const cell = viewport.querySelector<HTMLElement>(".ops-work-area, .route-destination-area");
    if (!cell) return null;
    const { offsetTop: top, offsetLeft: left, offsetWidth, offsetHeight } = cell;
    return { top, left, right: container.clientWidth - left - offsetWidth, bottom: container.clientHeight - top - offsetHeight };
  };
  // Use the actual overlay dimensions: the same figure can be in a phone, column or wide workspace.
  const insets = () => {
    const panel = viewport.querySelector<HTMLElement>(".route-trip-panel");
    const stacked = panel && panel.offsetWidth >= container.clientWidth - 32;
    return {
      right: panel && !stacked ? panel.offsetWidth + 24 : 0,
      bottom: stacked ? panel.offsetHeight + 12 : 0,
    };
  };
  const anchors = () => {
    operations?.markers();
    const target = current();
    if (!target?.trip || !target.split) return;
    const vehicle = viewport.querySelector<HTMLElement>(".route-vehicle:not([data-ops-lng])");
    const callout = viewport.querySelector<HTMLElement>(".route-callout");
    if (!callout) return;
    const project = ([lng, lat]: [number, number]) => map.project([lng + 360 * Math.round((map.getCenter().lng - lng) / 360), lat]);
    const at = project(target.split.at);
    const end = project(target.path.at(-1)!);
    const { right, bottom } = workArea() ?? insets();
    const w = container.clientWidth - Math.max(0, right - (operations ? 42 : 0));
    const h = container.clientHeight - Math.max(0, bottom - (operations ? 36 : 0));
    const width = callout.offsetWidth, height = callout.offsetHeight;
    const clamp = (left: number) => Math.max(8, Math.min(w - width - 8, left));
    let x = clamp(end.x - width / 2);
    const near = at.y >= end.y - 5 && at.y < end.y + height + 52;
    if (near && at.x > x - 18 && at.x < x + width + 18) {
      x = clamp(at.x < end.x ? at.x + 18 : at.x - width - 18);
    }
    const above = end.y + height + 32 > h || (near && at.x > x - 14 && at.x < x + width + 14 && end.y - height > (bottom ? 94 : 32));
    const y = above ? end.y - height - 26 : end.y + 26;
    if (vehicle) vehicle.style.transform = `translate(${at.x}px,${at.y}px) translate(-50%,-50%) rotate(${target.split.angle}deg)`;
    callout.style.transform = `translate(${x}px,${y}px)`;
    callout.style.setProperty("--tip", `${end.x - x}px`);
    callout.dataset.above = String(above);
    callout.style.visibility = end.x < x + 8 || end.x > x + width - 8 || y < 6 || y + height > h ? "hidden" : "";
  };
  const guides = () => {
    if (!loaded) return;
    if (!scene.geography.features.length) {
      if (!streets) map.getSource<GeoJSONSource>("geography")?.setData(coordinateGrid(map));
      return;
    }
    if (operations) return;
    // Keep secondary place names clear of the crop, trip panel and zoom controls.
    const { clientWidth: w, clientHeight: h } = container;
    const { right, bottom } = insets();
    const active = current()?.trip;
    const visible = scene.geography.features.flatMap(({ geometry, properties }, index) => {
      if (geometry.type !== "Point") return [];
      const { x, y } = map.project([geometry.coordinates[0], geometry.coordinates[1]]);
      const edge = 4 + properties?.label.length * 4;
      if (active && (x > w - right - edge || y > h - bottom - 36)) return [];
      return x > edge && x < w - edge && y > 12 && y < h - 36 && (y > 66 || x < w - 144 - edge) ? [index] : [];
    });
    map.setFilter("places", ["in", "$id", ...visible]);
  };
  const fit = (animate = false) => {
    const { clientWidth: w, clientHeight: h } = container;
    if (!w || !h) return;
    const all = mapBounds(scene.items);
    if (!all) return;
    const picked = current();
    const x = Math.min(112, Math.floor(w * 0.16));
    const y = Math.min(54, Math.floor(h * 0.16));
    const inset = insets();
    const padding = workArea() ?? (picked?.trip
      ? { left: Math.min(78, w * 0.11), right: inset.right + Math.min(118, w * 0.25), top: inset.bottom ? 90 : 75, bottom: inset.bottom + 58 }
      : { left: x, right: x, top: y, bottom: y });
    const extent = picked ? mapBounds([picked])! : all;
    if (extent[0] === extent[2] && extent[1] === extent[3]) {
      // Keep some of the original surroundings when a single marker is picked.
      const zoom = map.cameraForBounds(all, { padding, maxZoom: operations ? 13 : 10 })?.zoom ?? 10;
      map.easeTo({ center: [extent[0], extent[1]], zoom: zoom + 1.5, duration: animate ? 420 : 0,
        offset: [(padding.left - padding.right) / 2, (padding.top - padding.bottom) / 2] });
    } else {
      map.fitBounds(extent, { padding, maxZoom: picked?.trip || operations ? 17 : 13, duration: animate ? 520 : 0, linear: true });
    }
    anchors();
  };
  const update = (next: RouteScene) => {
    const previous = scene;
    scene = next;
    if (!loaded) return;
    const all = mapBounds(scene.items)!;
    const box = scene.geography.bbox;
    const bounds = box?.length === 4 && box[0] <= all[0] && box[1] <= all[1] && box[2] >= all[2] && box[3] >= all[3] ? box : null;
    if (bounds !== region) {
      region = bounds;
      map.setMaxBounds(bounds);
    }
    if (previous.geography !== scene.geography || !frame) {
      const coast = scene.geography.features.some(({ properties }) => properties?.kind === "land");
      map.setPaintProperty("water", "background-color", token(coast && !tiles ? "route-map-water" : "route-land"));
      map.getSource<GeoJSONSource>("geography")?.setData(scene.geography);
      if (!scene.geography.features.length) map.setFilter("places", ["==", "$type", "Point"]);
      guides();
    }
    const board = scene.operations;
    if (board) operations?.update(board, scene.focus);
    if (!board || !frame || previous.focus !== scene.focus || previous.operations?.routes !== board.routes || previous.operations.layers !== board.layers) {
      const paths = board ? board.layers.routes ? board.routes : [] : scene.items;
      const data = mapFeatures(paths, scene.focus, (hue) => token(`hue-${hue}`), Boolean(board));
      map.getSource<GeoJSONSource>("tracks")?.setData(data);
    }
    if (previous.items !== scene.items || !frame) {
      map.getSource<GeoJSONSource>("taken")?.setData({ type: "FeatureCollection", features: scene.items.flatMap((item) => {
        const at = item.trip ? item.split?.at : item.path.length === 1 ? item.path[0] : undefined;
        return at ? [{ type: "Feature" as const, properties: {}, geometry: { type: "Point" as const, coordinates: at } }] : [];
      }) });
    }
    const target = scene.items.find(({ id }) => id === scene.focus);
    const key = JSON.stringify([scene.focus, Boolean(target?.trip), board ? board.timeline : target ? mapBounds([target]) : all]);
    if (frame !== key || previous.geography !== scene.geography) fit(Boolean(frame));
    else anchors();
    frame = key;
  };
  const hit = ({ x, y }: { x: number; y: number }) => {
    const [first] = map.queryRenderedFeatures([[x - 7, y - 7], [x + 7, y + 7]], {
      layers: ["routes", "ahead", "stops", "names", ...(operations?.layerIds ?? [])].filter((id) => map.getLayer(id)),
    });
    return first;
  };
  const subscriptions = [
    map.on("error", (event) => {
      if (!("sourceId" in event) || event.sourceId !== STREETS) {
        // A layer that is refused is missing, and said; the map stays. Only without its style is there no map.
        console.error("Map:", event.error);
        if (!loaded) failed();
        return;
      }
      // One tile that does not arrive leaves a hole; the map's own description missing leaves no map.
      if (streets && !arrived) { streets = false; guides(); }
    }),
    map.on("sourcedata", (event) => {
      if (event.sourceId !== STREETS || !event.tile || arrived) return;
      arrived = true;
      if (!streets) { streets = true; map.getSource<GeoJSONSource>("geography")?.setData(scene.geography); }
    }),
    map.on("webglcontextlost", failed),
    map.on("style.load", () => {
      loaded = true;
      if (scene.operations) operations = addOperations(map, token);
      update(scene);
      // Slow tiles arrive on a map that can already be used.
      if (tiles) window.setTimeout(ready, 1500);
    }),
    map.on("load", ready),
    map.on("move", anchors),
    map.on("moveend", guides),
    map.on("click", ({ point }) => {
      const feature = hit(point);
      if (operations && feature?.layer.id === "ops-clusters") {
        const area = workArea()!;
        void operations.expand(feature, [(area.left - area.right) / 2, (area.top - area.bottom) / 2]);
      } else pick(feature?.properties.id ?? null);
    }),
    map.on("mousemove", ({ point }) => {
      const feature = hit(point);
      map.getCanvas().style.cursor = feature ? "pointer" : "";
      operations?.hover(feature, point);
    }),
  ];
  const observer = new ResizeObserver(() => { map.resize(); fit(); });
  const remove = () => {
    observer.disconnect();
    for (const subscription of subscriptions) subscription.unsubscribe();
    map.remove();
  };
  try {
    observer.observe(container);
    map.keyboard.disableRotation();
    map.touchZoomRotate.disableRotation();
    map.setStyle(mapStyle(token, Boolean(initial.operations), tiles));
  } catch (error) {
    remove();
    throw error;
  }
  function zoom(delta: number) {
    const cell = workArea();
    const around = cell ? map.unproject([
      (container.clientWidth + cell.left - cell.right) / 2,
      (container.clientHeight + cell.top - cell.bottom) / 2,
    ]) : map.getCenter();
    map.zoomTo(map.getZoom() + delta, { around, duration: operations ? 260 : 0 });
  }
  return { update, fit, zoom, remove };
}
