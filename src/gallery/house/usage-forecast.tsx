import { UsageForecast } from "@/house/delivery/usage-forecast";

export default function UsageSample() {
  return (
    <UsageForecast label="CI minutes" className="mx-auto w-full max-w-xl" unit="min"
      from="2026-12-01" through="2026-12-20" to="2026-12-31" alert={8000}
      parts={[
        { id: "browser", label: "Browser tests", amount: 3240 },
        { id: "build", label: "Build images", amount: 1680 },
        { id: "unit", label: "Unit tests", amount: 840 },
        { id: "lint", label: "Type checks", amount: 240 },
      ]}
    />
  );
}
