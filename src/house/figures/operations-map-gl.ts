import type { FeatureCollection, Point, Polygon } from "geojson";
import type { GeoJSONSource, Map as GLMap, MapGeoJSONFeature } from "maplibre-gl";
import { num } from "@/house/format";
import { words } from "@/house/locale";
import type { OperationsScene } from "./operations-map-model";

const layerIds = ["ops-assets", "ops-clusters", "ops-zones"];

/** Add operational layers to the existing RouteMap instance. Keep static sources off the replay clock. */
export function addOperations(map: GLMap, token: (name: string) => string) {
  const empty: FeatureCollection = { type: "FeatureCollection", features: [] };
  map.addSource("areas", { type: "geojson", data: empty });
  map.addSource("density", { type: "geojson", data: empty });
  map.addSource("sites", { type: "geojson", data: empty });
  map.addSource("assets", { type: "geojson", data: empty, cluster: true, clusterRadius: 28, clusterMaxZoom: 15 });
  map.addLayer({
    id: "ops-zones", type: "fill", source: "areas",
    paint: { "fill-color": ["get", "color"], "fill-opacity": ["case", ["get", "picked"], 0.2, 0.07] },
  }, "places");
  map.addLayer({
    id: "ops-outlines", type: "line", source: "areas",
    paint: {
      "line-color": ["get", "color"], "line-width": ["case", ["get", "picked"], 2, 1.25],
      "line-dasharray": [4, 3], "line-opacity": 0.75,
    },
  }, "places");
  map.addLayer({
    id: "ops-density", type: "heatmap", source: "density",
    paint: {
      "heatmap-radius": ["interpolate", ["linear"], ["zoom"], 9, 26, 14, 75],
      "heatmap-opacity": 0.62,
      "heatmap-color": ["interpolate", ["linear"], ["heatmap-density"], 0, token("route-density-fade"),
        0.1, token("route-density-low"), 0.26, token("hue-blue"), 0.48, token("hue-teal"), 0.7, token("hue-amber"), 1, token("hue-rose")],
    },
  }, "places");
  map.addLayer({
    id: "ops-assets", type: "circle", source: "assets", filter: ["!has", "point_count"],
    paint: { "circle-radius": 5.5, "circle-color": ["get", "color"], "circle-stroke-width": 2, "circle-stroke-color": token("card") },
  });
  map.addLayer({
    id: "ops-clusters", type: "circle", source: "assets", filter: ["has", "point_count"],
    paint: { "circle-radius": ["step", ["get", "point_count"], 13, 10, 16, 100, 20],
      "circle-color": token("ink"), "circle-stroke-color": token("card"), "circle-stroke-width": 2 },
  });
  map.addLayer({
    id: "ops-counts", type: "symbol", source: "assets", filter: ["has", "point_count"],
    layout: { "text-field": ["get", "point_count_abbreviated"], "text-font": ["system-ui"], "text-size": 12, "text-allow-overlap": true },
    paint: { "text-color": token("card") },
  });
  // A place says its name beside its pin, unless another name or pin is there: then the pointer says it.
  map.addLayer({
    id: "ops-names", type: "symbol", source: "sites",
    layout: { "text-field": ["get", "label"], "text-font": ["system-ui", "Inter"], "text-size": 12, "text-variable-anchor": ["top", "bottom", "left", "right"], "text-radial-offset": 1.6, "text-padding": 4 },
    paint: { "text-color": token("ink"), "text-halo-color": token("card"), "text-halo-width": 1.75 },
  }, "taken");
  let previous: OperationsScene | undefined;
  let focus: string | null = null;
  function update(scene: OperationsScene, selected: string | null) {
    const { layers, points, zones } = scene;
    if (previous?.points !== points || previous.layers !== layers || selected !== focus) {
      const data: FeatureCollection<Point> = { type: "FeatureCollection", features: points.map((point) => ({
        type: "Feature", geometry: { type: "Point", coordinates: point.path[0] },
        properties: { id: point.id, label: point.label, layer: point.layer, color: token(`hue-${point.hue}`) },
      })) };
      map.getSource<GeoJSONSource>("density")!.setData(layers.density ? data : empty);
      // The picked one already says its name in full over its pin.
      map.getSource<GeoJSONSource>("sites")!.setData(layers.sites ? {
        ...data, features: data.features.filter(({ properties }) => properties?.layer === "sites" && properties.id !== selected),
      } : empty);
      map.getSource<GeoJSONSource>("assets")!.setData(layers.assets ? {
        ...data, features: data.features.filter(({ properties }) => properties?.layer === "assets" && properties.id !== selected),
      } : empty);
    }
    if (previous?.zones !== zones || previous.layers.zones !== layers.zones || selected !== focus) {
      const areas: FeatureCollection<Polygon> = { type: "FeatureCollection", features: zones.map((zone) => ({
        type: "Feature", geometry: { type: "Polygon", coordinates: [zone.path] },
        properties: { id: zone.id, label: zone.label, color: token(`hue-${zone.hue}`), picked: zone.id === selected },
      })) };
      map.getSource<GeoJSONSource>("areas")!.setData(layers.zones ? areas : empty);
    }
    previous = scene;
    focus = selected;
  }

  const viewport = map.getContainer().parentElement!;
  const tooltip = viewport.querySelector<HTMLElement>(".ops-tooltip");
  function hover(feature?: MapGeoJSONFeature, pointer?: { x: number; y: number }) {
    if (!tooltip) return;
    const text = feature?.properties.label || (feature?.properties.point_count ? words.operations.cluster(num(feature.properties.point_count)) : "");
    tooltip.hidden = !text || !pointer;
    if (!text || !pointer) return;
    tooltip.textContent = text;
    const { x, y } = pointer;
    tooltip.style.transform = `translate(${x}px,${y - 16}px) translate(-50%,-100%)`;
  }
  map.on("mouseout", () => hover());
  map.on("movestart", () => hover());
  function markers() {
    const center = map.getCenter().lng;
    for (const el of viewport.querySelectorAll<HTMLElement>("[data-ops-lng]")) {
      const lng = Number(el.dataset.opsLng);
      const { x, y } = map.project([lng + 360 * Math.round((center - lng) / 360), Number(el.dataset.opsLat)]);
      el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${el.dataset.angle || 0}deg)`;
    }
  }
  async function expand(cluster: MapGeoJSONFeature, offset: [number, number]) {
    if (cluster.geometry.type !== "Point") return;
    const [lng, lat] = cluster.geometry.coordinates;
    const source = map.getSource<GeoJSONSource>("assets")!;
    const zoom = await source.getClusterExpansionZoom(cluster.properties.cluster_id).catch(() => null);
    if (zoom !== null && map.getContainer().isConnected && map.getSource("assets") === source) {
      map.easeTo({ center: [lng, lat], zoom, offset, duration: 420 });
    }
  }
  return { update, markers, hover, expand, layerIds };
}
