import { TimeZoneOverlapFinder } from "@/house/planning/time-zone-overlap-finder";

export default function TimeZoneOverlapFinderSample() {
  return <TimeZoneOverlapFinder label="Editorial handoff" date="2026-03-16" cities={[
    { label: "New York", zone: "America/New_York", from: 480, to: 1020 },
    { label: "Lisbon", zone: "Europe/Lisbon", from: 540, to: 1080 },
    { label: "Pune", zone: "Asia/Kolkata", from: 750, to: 1230 },
  ]} />;
}
