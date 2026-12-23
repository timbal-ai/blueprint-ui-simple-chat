import { Database, Video, Mic } from "@/house/icons";
import { useState } from "react";
import { SpendControls, type SpendingRule } from "@/house/money/spend-controls";
export default function Sample() {
  const [rule, set] = useState<SpendingRule>({ limit: 60000, alerts: [50, 75, 90], pause: true, alertPercent: 50 });
  return (
    <SpendControls
      label="Metered services · Workshop"
      rule={rule}
      spent={32400}
      forecast={67700}
      period={{ start: "2027-01-01", days: 31, elapsed: 18 }}
      history={[900, 2100, 2400, 3200, 6900, 7600, 8150, 11400, 14900, 16100, 16250, 17700, 21100, 23200, 28400, 30050, 31400]}
      presets={[40000, 60000, 75000, 90000]}
      email="office@northpier.example"
      meters={[
        { id: "a", icon: <Video />, label: "Rendering", detail: "Per GPU minute", spent: 19400, forecast: 37900 },
        { id: "b", icon: <Database />, label: "Archive", detail: "Per GB", spent: 9300, forecast: 20800 },
        { id: "c", icon: <Mic />, label: "Captions", detail: "Per audio minute", spent: 3700, forecast: 9000 },
      ]}
      onSave={set}
    />
  );
}
