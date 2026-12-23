import type { DottedMapOutline } from "@/house/figures/dotted-map";

/**
 * A made-up land for the shelf: an island with a bay and two islets, drawn in
 * open sea so it is no real country. A product supplies its own outline (its
 * country, its region, its site) in the same shape.
 */
export const SAMPLE_LAND: DottedMapOutline = {
  frame: { west: -39.8, east: -29.6, south: 30.4, north: 36 },
  shapes: [
    [
      [-38.6, 35.2], [-37.8, 35.5], [-36.9, 35.3], [-36.2, 35.6], [-35.3, 35.4], [-34.6, 35.0], [-33.8, 35.2], [-33.0, 34.8],
      [-32.4, 34.2], [-31.6, 33.9], [-31.3, 33.2], [-31.8, 32.6], [-31.5, 32.0], [-32.1, 31.5], [-32.9, 31.6], [-33.4, 31.0],
      [-34.2, 30.8], [-35.0, 31.2], [-35.6, 30.9], [-36.4, 31.3], [-36.9, 31.9], [-37.6, 32.1], [-38.1, 32.7], [-38.7, 33.1],
      [-38.9, 33.8], [-38.5, 34.3], [-38.9, 34.8],
    ],
    [[-30.8, 35.4], [-30.4, 35.6], [-30.0, 35.3], [-30.3, 34.9], [-30.8, 35.0]],
    [[-39.4, 31.4], [-38.9, 31.6], [-38.6, 31.1], [-39.1, 30.8]],
  ],
};

export interface Van {
  id: string;
  name: string;
  where: string;
  lng: number;
  lat: number;
  live: boolean;
  since: string;
}

/** Six vans: four moving, one parked, and one on the ferry, at sea, so counted and not drawn. */
export const VANS: Van[] = [
  { id: "v7", name: "Van 7", where: "North depot", lng: -35.0, lat: 33.4, live: true, since: "Left at 14:05" },
  { id: "v2", name: "Van 2", where: "Harbour road", lng: -31.7, lat: 33.5, live: true, since: "Left at 13:40" },
  { id: "v4", name: "Van 4", where: "West hills", lng: -36.8, lat: 34.4, live: true, since: "Left at 12:55" },
  { id: "v9", name: "Van 9", where: "South market", lng: -33.5, lat: 32.2, live: true, since: "Left at 14:20" },
  { id: "v5", name: "Van 5", where: "Old quarry", lng: -37.2, lat: 32.5, live: false, since: "Parked since 11:10" },
  { id: "v3", name: "Van 3", where: "On the ferry", lng: -31.0, lat: 31.0, live: true, since: "Sailed at 13:15" },
];
