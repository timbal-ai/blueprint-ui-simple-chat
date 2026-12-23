import { UsageForecast } from "@/house/delivery/usage-forecast";
export default function Sample() {
  return (
    <UsageForecast
      label="CI runner time"
      unit="min"
      from="2026-12-01"
      through="2026-12-23"
      to="2026-12-31"
      allowance={42000}
      alert={36960}
      billing={{
        label: "Plan",
        detail: "Forge · Team plan · 42,000 minutes per cycle. Extra runtime costs $0.012 per minute.",
      }}
      parts={[
        { id: "unit", label: "unit-linux.yml", amount: 14800 },
        { id: "pack", label: "package.yml", amount: 9600 },
        { id: "ui", label: "browser.yml", amount: 5250 },
      ]}
    />
  );
}
