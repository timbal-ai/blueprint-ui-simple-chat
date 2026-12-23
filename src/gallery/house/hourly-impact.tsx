import { HourlyImpact } from "@/house/delivery/hourly-impact";
export default function Sample() {
  const items = [
    [
      "Missing account key",
      "profile.ts · introduced 4.6",
      922,
      [4, 5, 8, 11, 12, 7, 6, 5, 4, 2, 3, 1, 1, 2, 2, 5, 8, 12, 10, 11, 13, 12, 9, 6],
    ],
    [
      "Token refresh timed out",
      "session.ts · introduced 4.5",
      418,
      [0, 1, 0, 0, 0, 0, 0, 1, 1, 0, 2, 0, 0, 1, 0, 0, 4, 1, 12, 19, 22, 16, 4, 1],
    ],
    [
      "Duplicate shipment number",
      "orders.ts · patched 4.9",
      286,
      [1, 2, 2, 3, 1, 0, 2, 5, 1, 0, 0, 1, 2, 3, 2, 1, 2, 24, 2, 1, 0, 0, 0, 0],
    ],
    [
      "Thumbnail unavailable",
      "preview.ts · introduced 4.7",
      159,
      [8, 5, 7, 6, 1, 1, 2, 2, 1, 0, 2, 0, 0, 0, 8, 13, 11, 2, 1, 1, 1, 3, 1, 1],
    ],
    [
      "Invalid warehouse code",
      "stock.ts · introduced 4.4",
      73,
      [5, 11, 8, 10, 6, 3, 2, 1, 0, 0, 1, 1, 2, 3, 5, 3, 8, 12, 8, 10, 9, 7, 10, 9],
    ],
    [
      "Unexpected locale",
      "language.ts · introduced 4.8",
      24,
      [2, 4, 2, 1, 2, 0, 0, 1, 1, 1, 1, 0, 0, 0, 1, 1, 0, 1, 2, 1, 2, 3, 4, 2],
    ],
  ] as const;
  return (
    <HourlyImpact
      label="Open errors"
      context="Mobile 4.9 · past 24 hours"
      limit={5}
      unit="Users"
      start="2026-12-22T12:00:00Z"
      marker={{ label: "Release", at: "2026-12-23T05:32:00Z" }}
      items={items.map(([label, detail, affected, series], i) => ({
        id: label,
        label,
        detail,
        affected,
        hourly: series.map((n) => n * (24 - i * 4)),
      }))}
    />
  );
}
