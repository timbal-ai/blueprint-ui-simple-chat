import { TimeZoneOverlapFinder } from "@/house/planning/time-zone-overlap-finder";

export default function TimeZoneOverlapFinderSample() {
  return (
    <TimeZoneOverlapFinder
      label="Editorial handoff"
      date="2026-03-16"
      cities={[
        { label: "New York", person: "Ola Reed", zone: "America/New_York", from: 480, to: 1020 },
        { label: "Lisbon", person: "Paulo Leal", zone: "Europe/Lisbon", from: 540, to: 1080 },
        { label: "Pune", person: "Reva Das", zone: "Asia/Kolkata", from: 750, to: 1230 },
      ]}
    />
  );
}
