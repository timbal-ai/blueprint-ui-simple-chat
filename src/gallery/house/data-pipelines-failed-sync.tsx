import { useState } from "react";
import { toast } from "@/house/controls/toast";
import { HealthStrip } from "@/house/reliability/health-strip";

export default function Failure() {
  const [fixed, set] = useState(false);
  const now = "2026-12-15T15:00Z";
  return (
    <HealthStrip
      label={fixed ? "Sync restored" : "Sync interrupted"}
      kind="source"
      now={now}
      rows={[
        {
          id: "drift",
          label: "Drift",
          interval: 30,
          context: "Sales",
          lastSync: fixed ? now : "2026-12-15T11:30Z",
          due: fixed ? "2026-12-15T15:30Z" : "2026-12-15T12:00Z",
          failure: fixed
            ? undefined
            : {
                since: "2026-12-15T12:00Z",
                missed: 7,
                held: 12,
                message: "Workspace grant revoked",
                log: Array.from({ length: 7 }, (_, i) => ({
                  at: new Date(Date.parse(now) - i * 1800000).toISOString(),
                  message: i === 6 ? "Workspace grant revoked" : "Skipped · waiting for authorization",
                })),
              },
        },
      ]}
      onReconnect={() => {
        set(true);
        toast.success("Drift imports resumed");
      }}
    />
  );
}
