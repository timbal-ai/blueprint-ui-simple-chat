import { DottedMap } from "@/house/figures/dotted-map";
import { WORLD_OUTLINE } from "@/house/figures/world-outline";

/** Any part of the world is the same coast in a smaller frame. */
const EUROPE = { ...WORLD_OUTLINE, frame: { west: -11, east: 32, south: 35, north: 60 } };

export default function WorldOutlineSample() {
  return (
    <div className="grid w-full items-start gap-8 @3xl:grid-cols-[2fr_1fr]">
      <DottedMap
        outline={WORLD_OUTLINE}
        points={[{ id: "nyc", lng: -74, lat: 40.7, live: true }, { id: "sao", lng: -46.6, lat: -23.5, live: true }, { id: "sin", lng: 103.8, lat: 1.4 }]}
        label="Three offices, two open now"
        className="w-full"
      />
      <DottedMap
        outline={EUROPE}
        points={[{ id: "par", lng: 2.35, lat: 48.86, live: true }, { id: "war", lng: 21, lat: 52.2, live: true }]}
        label="Two European offices"
        className="w-full"
      />
    </div>
  );
}
