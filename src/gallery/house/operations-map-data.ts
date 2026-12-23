import type { OperationsEvent, OperationsPoint, OperationsSnapshot, OperationsZone } from "@/house/figures/operations-map";
import type { RouteMapGeography, RouteMapRoute } from "@/house/figures/route-map";
import { time } from "@/house/format";

import city from "./barcelona.json?raw";

/** Real streets (see barcelona.md); all operations, incidents and times are illustrative. */
export const BARCELONA: RouteMapGeography = { ...JSON.parse(city), attributionHref: "https://www.openstreetmap.org/copyright" };
const minute = 60000;
export const start = new Date(2026, 11, 23, 9, 10).getTime();
const at = (offset: number) => start + offset * minute;
const stamp = (offset: number) => time(new Date(at(offset)).toISOString());

const points: OperationsPoint[] = [
  { id: "west", kind: "site", label: "Les Corts", lng: 2.126, lat: 41.39, note: "West distribution hub · 4 loading bays" },
  { id: "centre", kind: "site", label: "Gràcia", lng: 2.156, lat: 41.403, note: "Collection point · 12 parcels ready" },
  { id: "dock", kind: "site", label: "Barceloneta", lng: 2.185, lat: 41.377, note: "Port dispatch · Gate 6" },
  { id: "north", kind: "site", label: "La Verneda", lng: 2.209, lat: 41.42, note: "North service centre · 2 mechanics" },
  ...[
    [2.139, 41.389], [2.14, 41.3895], [2.141, 41.3886], [2.1382, 41.3898],
    [2.1437, 41.4023], [2.146, 41.401], [2.153, 41.4137], [2.169, 41.4164],
    [2.16, 41.382], [2.159, 41.3831], [2.162, 41.3823], [2.165, 41.383],
    [2.176, 41.391], [2.181, 41.395], [2.192, 41.396], [2.1926, 41.395],
    [2.205, 41.407], [2.207, 41.407], [2.197, 41.418], [2.195, 41.417],
    [2.143, 41.371], [2.139, 41.367], [2.144, 41.3718], [2.155, 41.37],
  ].map(([lng, lat], i): OperationsPoint => ({
    id: `unit-${i}`, lng, lat, kind: "asset", label: `BCN-${710 + i}`,
    hue: i % 3 ? "blue" : "teal", note: i % 3 ? "Cargo bike · Available" : "Cargo bike · In service",
  })),
];

export const zones: OperationsZone[] = [
  { id: "district", label: "Poblenou", hue: "blue", note: "East service area · Last-mile deliveries",
    ring: [[2.185, 41.399], [2.199, 41.409], [2.214, 41.403], [2.197, 41.39]] },
  { id: "park", label: "Montjuïc", hue: "teal", note: "Limited vehicle access · Service permits required",
    ring: [[2.137, 41.37], [2.153, 41.3715], [2.164, 41.3655], [2.155, 41.3575], [2.143, 41.36]] },
];

// Simplified illustrative paths derived from the local street network, not driving directions.
const routes: RouteMapRoute[] = [
  {
    id: "sants", label: "CN-784291", from: "Sants", to: "Sagrada Família", hue: "green", stops: [5, 8],
    path: [[2.137, 41.37959], [2.1355, 41.38179], [2.13826, 41.38284], [2.13995, 41.38369],
      [2.14131, 41.38459], [2.146, 41.38816], [2.14826, 41.38648], [2.15056, 41.38821],
      [2.15282, 41.3865], [2.16992, 41.39939], [2.16767, 41.4011], [2.17438, 41.40615], [2.17665, 41.40443]],
    trip: {
      reference: "R-17", driver: "Marc Reyes", destination: "Sagrada Família", originCode: "SNT", destinationCode: "SFA",
      departure: stamp(-5), arrival: stamp(84), remainingMinutes: 24, delayed: false, speed: 34, unit: "km/h", gear: "D",
      telemetry: { engineF: 194, normalF: [175, 213], fuelPercent: 68, rangeMiles: 210, pressurePsi: 41, targetPsi: 50, tyre: "Rear right" },
    },
  },
  {
    id: "port", label: "CN-512078", from: "Poble-sec", to: "Fòrum", hue: "blue", stops: [2, 10, 17],
    path: [[2.14989, 41.3751], [2.16981, 41.37502], [2.17333, 41.3748], [2.175, 41.37573],
      [2.17538, 41.37623], [2.17736, 41.3757], [2.17748, 41.37594], [2.17788, 41.37617],
      [2.18215, 41.38137], [2.18286, 41.38093], [2.18382, 41.38122], [2.18461, 41.38155],
      [2.18519, 41.38201], [2.18975, 41.38405], [2.1922, 41.3853], [2.19607, 41.38805],
      [2.19638, 41.38804], [2.2059, 41.39516], [2.20743, 41.39646], [2.2095, 41.39942],
      [2.2101, 41.40004], [2.212, 41.40147], [2.21152, 41.40183], [2.21377, 41.40353], [2.21257, 41.40444]],
    trip: {
      reference: "R-09", driver: "Aina Mas", destination: "Fòrum · Gate 2", originCode: "PSE", destinationCode: "FOR",
      departure: stamp(-22), arrival: stamp(98), remainingMinutes: 38, delayed: false, speed: 43, unit: "km/h", gear: "D",
      telemetry: { engineF: 185, normalF: [175, 213], fuelPercent: 51, rangeMiles: 164, pressurePsi: 50, targetPsi: 50, tyre: "Front left" },
    },
  },
  {
    id: "clot", label: "CN-903316", from: "La Sagrera", to: "Poblenou", hue: "amber", stops: [5],
    path: [[2.18992, 41.42403], [2.18883, 41.424], [2.18893, 41.42203], [2.18727, 41.4208],
      [2.18702, 41.42079], [2.18704, 41.40502], [2.18789, 41.40437], [2.1889, 41.4036],
      [2.19065, 41.40408], [2.19371, 41.40173], [2.194, 41.40173], [2.194, 41.40144],
      [2.19477, 41.40086], [2.1961, 41.39987], [2.19723, 41.40073], [2.2006, 41.39816]],
    trip: {
      reference: "R-26", driver: "Pau Vidal", destination: "Poblenou Hub", originCode: "SGR", destinationCode: "PBL",
      departure: stamp(0), arrival: stamp(117), remainingMinutes: 57, delayed: true, speed: 21, unit: "km/h", gear: "D",
    },
  },
];

export const events: OperationsEvent[] = [
  { id: "dispatch", targetId: "clot", at: at(0), title: "Left La Sagrera" },
  { id: "hub", targetId: "west", at: at(9), title: "Loading bays open" },
  { id: "pickup", targetId: "sants", at: at(17), title: "Collection complete" },
  { id: "entry", targetId: "district", at: at(25), title: "Service area opened" },
  { id: "port", targetId: "dock", at: at(37), title: "Gate 6 available" },
  { id: "delay", targetId: "clot", at: at(46), title: "Delivery delayed", alert: true },
  { id: "road", targetId: "closure", at: at(51), title: "Lane closed", alert: true },
  { id: "drop", targetId: "port", at: at(56), title: "Port Vell stop completed" },
  { id: "pressure", targetId: "sants", at: at(59), title: "Low tyre pressure", alert: true },
  { id: "check-in", targetId: "north", at: at(60.5), title: "Service crew checked in" },
  { id: "return", targetId: "unit-7", at: at(62), title: "Bike available" },
];

const incident: OperationsPoint = { id: "closure", label: "Avinguda Diagonal", lng: 2.173, lat: 41.399,
  kind: "incident", note: "One lane closed for maintenance. Allow 10 extra minutes." };

export function observation(offset: number, notified = false, reply = false): OperationsSnapshot {
  return {
    at: at(offset), points: offset >= 51 ? [...points, incident] : points,
    routes: routes.map((route, i) => {
      const trip = route.trip!;
      const progress = Math.min(1, [0.05, 0.13, 0][i] + offset * [0.009, 0.008, 0.006][i]);
      const telemetry = trip.telemetry && i === 0 ? {
        ...trip.telemetry, pressurePsi: offset >= 59 ? 41 : 50, notified, reply: reply ? "I'll stop at the next service point." : undefined,
      } : trip.telemetry;
      return { ...route, progress, trip: { ...trip, telemetry, delayed: trip.delayed && offset >= 46, remainingMinutes: Math.max(0, Math.round(trip.remainingMinutes + 60 - offset)) } };
    }),
  };
}

export const history = [0, 9, 17, 25, 37, 46, 51, 56, 59].map((offset) => observation(offset));
