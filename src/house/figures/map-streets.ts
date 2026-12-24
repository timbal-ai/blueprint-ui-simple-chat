import type { ExpressionSpecification, LayerSpecification } from "maplibre-gl";

import { config } from "@/app/config";

/**
 * The real map under every map piece: OpenStreetMap's streets, water, parks, buildings and names, as
 * vector tiles in the OpenMapTiles schema (`map.tiles` in `src/app/config.ts`), painted with the house's
 * own colours so it is the same map in both themes. Nothing here is a product's to draw or to invent.
 */
export const STREETS = "streets";

const kinds = (...names: string[]): ExpressionSpecification => ["match", ["get", "class"], names, true, false];
const zoomed = (...stops: number[]): ExpressionSpecification => ["interpolate", ["exponential", 1.5], ["zoom"], ...stops] as ExpressionSpecification;

/** The name in the product's language where the map has it, else as it is written there. */
const name: ExpressionSpecification = ["coalesce", ["get", `name:${config.locale}`], ["get", "name:latin"], ["get", "name"]];

export function streetLayers(token: (name: string) => string): { ground: LayerSpecification[]; names: LayerSpecification[] } {
  const from = (layer: string) => ({ source: STREETS, "source-layer": layer });
  const round = { "line-cap": "round", "line-join": "round" } as const;
  const face = { "text-font": ["system-ui", "Inter"], "text-field": name };
  const ink = { "text-color": token("route-place"), "text-halo-color": token("route-land"), "text-halo-width": 1.5 };
  const road = (id: string, minzoom: number, filter: ExpressionSpecification, width: ExpressionSpecification, opacity = 1): LayerSpecification => ({
    id: `street-${id}`, type: "line", ...from("transportation"), minzoom, layout: round,
    filter: ["all", ["!=", ["get", "brunnel"], "tunnel"], filter],
    paint: { "line-color": token("route-road"), "line-width": width, "line-opacity": opacity },
  });
  return {
    ground: [
      { id: "street-green", type: "fill", ...from("landcover"), filter: kinds("grass", "wood"), paint: { "fill-color": token("route-park"), "fill-opacity": 0.55 } },
      { id: "street-park", type: "fill", ...from("park"), paint: { "fill-color": token("route-park"), "fill-opacity": 0.7 } },
      { id: "street-water", type: "fill", ...from("water"), filter: ["!=", ["get", "brunnel"], "tunnel"], paint: { "fill-color": token("route-map-water") } },
      { id: "street-river", type: "line", ...from("waterway"), layout: round, filter: ["!=", ["get", "brunnel"], "tunnel"], paint: { "line-color": token("route-map-water"), "line-width": zoomed(8, 0.6, 14, 3, 18, 12) } },
      { id: "street-runway", type: "line", ...from("aeroway"), minzoom: 10, filter: kinds("runway", "taxiway"), paint: { "line-color": token("route-building"), "line-width": zoomed(10, 1, 14, 8, 17, 40) } },
      { id: "street-building", type: "fill", ...from("building"), minzoom: 13, paint: { "fill-color": token("route-building"), "fill-opacity": ["interpolate", ["linear"], ["zoom"], 13, 0, 14.5, 0.8] } },
      road("rail", 11, kinds("rail"), zoomed(11, 0.4, 16, 1.5), 0.5),
      road("lane", 13, kinds("minor", "service", "track"), zoomed(13, 0.6, 15, 3, 18, 16), 0.8),
      road("avenue", 10, kinds("secondary", "tertiary"), zoomed(10, 0.4, 13, 2, 15, 6, 18, 22), 0.9),
      road("main", 7, kinds("primary", "trunk"), zoomed(7, 0.4, 11, 1.4, 14, 5, 18, 28)),
      road("motorway", 5, kinds("motorway"), zoomed(5, 0.5, 9, 1.5, 12, 3, 15, 8, 18, 32)),
      { id: "street-border", type: "line", ...from("boundary"), filter: ["all", ["<=", ["get", "admin_level"], 4], ["!=", ["get", "maritime"], 1]], paint: { "line-color": token("route-place"), "line-opacity": 0.4, "line-width": 1, "line-dasharray": [3, 3] } },
    ],
    names: [
      { id: "street-names", type: "symbol", ...from("transportation_name"), minzoom: 13.5, layout: { ...face, "symbol-placement": "line", "text-size": 11, "symbol-spacing": 320, "text-padding": 12 }, paint: { ...ink, "text-opacity": 0.85 } },
      { id: "street-quarters", type: "symbol", ...from("place"), minzoom: 11, filter: kinds("suburb", "quarter", "neighbourhood"), layout: { ...face, "text-size": 11, "text-padding": 14, "symbol-sort-key": ["get", "rank"] }, paint: ink },
      { id: "street-towns", type: "symbol", ...from("place"), minzoom: 8, filter: kinds("town", "village"), layout: { ...face, "text-size": 12, "text-padding": 12, "symbol-sort-key": ["get", "rank"] }, paint: ink },
      { id: "street-cities", type: "symbol", ...from("place"), filter: kinds("city"), layout: { ...face, "text-size": ["interpolate", ["linear"], ["zoom"], 5, 12, 11, 15], "text-padding": 12, "symbol-sort-key": ["get", "rank"] }, paint: { ...ink, "text-color": token("ink-secondary") } },
    ],
  };
}
