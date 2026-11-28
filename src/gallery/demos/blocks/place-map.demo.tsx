import { useState } from "react";

import type { Place } from "@/blocks/place-map/place";
import { PlaceList } from "@/blocks/place-map/place-list";
import { PlaceMap } from "@/blocks/place-map/place-map";
import type { Demo } from "@/gallery/demo";
import type { Tone } from "@/ui/tone";

const STOPS: [string, string, number, number, Tone, string][] = [
  ["Stop 1", "Carrer de Mallorca 401", 41.4036, 2.1744, "success", "09:10"],
  ["Stop 2", "Passeig de Gràcia 92", 41.3953, 2.1619, "success", "09:35"],
  ["Stop 3", "Carrer d'Aragó 255", 41.3917, 2.1649, "success", "09:50"],
  ["Stop 4", "Plaça de Catalunya 1", 41.387, 2.17, "success", "10:15"],
  ["Stop 5", "La Rambla 91", 41.3817, 2.1716, "warning", "10:40"],
  ["Stop 6", "Carrer de Montcada 15", 41.3852, 2.1811, "info", "11:05"],
  ["Stop 7", "Passeig de Colom 2", 41.3787, 2.1795, "info", "11:30"],
  ["Stop 8", "Passeig Marítim 30", 41.3862, 2.1967, "info", "11:55"],
  ["Stop 9", "Carrer de Pujades 77", 41.3975, 2.1936, "info", "12:20"],
  ["Stop 10", "Avinguda Diagonal 211", 41.4034, 2.1896, "danger", "12:45"],
  ["Stop 11", "Carrer de la Marina 266", 41.4058, 2.181, "info", "13:10"],
  ["Stop 12", "Travessera de Gràcia 180", 41.4041, 2.1594, "neutral", "13:40"],
];

const PLACES: Place[] = STOPS.map(([label, detail, lat, lng, tone], index) => ({ id: `stop-${index + 1}`, label, detail, lat, lng, tone }));
const WINDOW = Object.fromEntries(STOPS.map((stop, index) => [`stop-${index + 1}`, stop[5]]));
const ROUTE = PLACES.map((place) => [place.lat, place.lng] as [number, number]);

function Paired() {
  const [selected, setSelected] = useState<string | null>("stop-5");
  return (
    <div className="flex min-h-0 flex-1 gap-3 max-sm:flex-col">
      <div className="flex min-h-0 w-72 shrink-0 flex-col max-sm:order-last max-sm:w-full max-sm:flex-1">
        <PlaceList label="Stops" places={PLACES} selectedId={selected} onSelect={setSelected} renderMeta={(place) => WINDOW[place.id]} />
      </div>
      <PlaceMap label="Today's stops" places={PLACES} selectedId={selected} onSelect={setSelected} route={ROUTE} />
    </div>
  );
}

const demo: Demo = {
  title: "PlaceMap and PlaceList",
  summary: "Place things on a map and pick one, from the map or from its list.",
  states: [
    { id: "paired", label: "Map and list, one selection", height: 560, render: () => <Paired /> },
    { id: "map", label: "Map alone", height: 360, render: () => <PlaceMap label="Stops" places={PLACES.slice(0, 6)} /> },
    { id: "loading", label: "Loading", height: 280, render: () => <PlaceMap label="Stops" places={[]} loading /> },
    { id: "empty", label: "Empty: still a map", height: 280, render: () => <PlaceMap label="Stops" places={[]} empty={{ title: "No stops today" }} /> },
    {
      id: "error",
      label: "Error: a style that does not load",
      height: 280,
      render: () => <PlaceMap label="Stops" places={PLACES} styleUrl="/api/no-such-map-style.json" />,
    },
    {
      id: "list",
      label: "List alone, and its states",
      render: () => (
        <div className="grid gap-6 sm:grid-cols-3">
          <div className="flex h-64 flex-col">
            <PlaceList label="Stops" places={PLACES} selectedId="stop-2" renderMeta={(place) => WINDOW[place.id]} />
          </div>
          <PlaceList label="Stops" places={[]} loading />
          <PlaceList label="Stops" places={[]} empty={{ title: "No stops today" }} />
        </div>
      ),
    },
  ],
};

export default demo;
