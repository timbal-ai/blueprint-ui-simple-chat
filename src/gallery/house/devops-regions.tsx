import { HealthStrip } from "@/house/reliability/health-strip";
import { WORLD_OUTLINE } from "@/house/figures/world-outline";

export default function Regions() {
  return (
    <HealthStrip
      label="Edge response"
      note="Dispatch API · hourly median against the past week"
      kind="region"
      outline={WORLD_OUTLINE}
      rows={[
        { id: "us", label: "na-central", context: "Denver", lng: -105, lat: 40, median: 47, usual: 46, target: 80 },
        { id: "eu", label: "eu-south", context: "Madrid", lng: -4, lat: 40, median: 159, usual: 95, target: 125 },
        { id: "br", label: "sa-east", context: "São Paulo", lng: -47, lat: -22, median: 68, usual: 66, target: 95 },
        { id: "in", label: "in-south", context: "Hyderabad", lng: 78, lat: 17, median: 44, usual: 45, target: 85 },
        { id: "ca", label: "ca-east", context: "Ottawa", lng: -76, lat: 45, median: 63, usual: 61, target: 90 },
        { id: "au", label: "au-east", context: "Sydney", lng: 150, lat: -33, median: 124, usual: 126, target: 185 },
      ]}
    />
  );
}
