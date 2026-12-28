import { DottedMap } from "@/house/figures/dotted-map";
import { SPAIN_OUTLINE } from "@/house/figures/spain-outline";

const SITES = [
  { id: "sev", lng: -5.98, lat: 37.39, live: true },
  { id: "bad", lng: -6.97, lat: 38.88, live: true },
  { id: "alb", lng: -1.86, lat: 38.99, live: true },
  { id: "zar", lng: -0.89, lat: 41.65 },
];

export default function SpainOutlineSample() {
  return (
    <DottedMap
      outline={SPAIN_OUTLINE}
      points={SITES}
      callout={{ pointId: "zar", title: "Zaragoza", detail: "Stopped since 9:40" }}
      label="Four sites, three running"
      className="mx-auto w-full max-w-md"
    />
  );
}
