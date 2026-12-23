import { useState } from "react";
import { ApiKeys, type KeySummary } from "@/house/access/api-keys";
import { addDays, today } from "@/house/format";
const permissions = ["Read the production board", "Update call sheets", "Publish delivery events", "Manage workspace access"].map(
  (label, i) => ({ id: ["view", "edit", "events", "manage"][i], label }),
);
const initial: KeySummary[] = ["Delivery service", "Sandbox worker", "Archive sync", "Review bot", "Retired importer"].map((label, i) => {
  const daily = [8200, 11600, 15200, 12700, 9900, 13600, 7400, 5100].map((n) => Math.round(n * [1, 0.34, 0.12, 0, 0][i]));
  return {
    label,
    id: label,
    daily,
    requests: daily.reduce((a, n) => a + n, 0),
    failed: [267, 54, 12, 0, 0][i],
    owner: "Ira Neal",
    environment: i % 2 ? "test" : "live",
    scopes: i === 1 ? ["view"] : ["view", "edit", "events"],
    created: `2026-0${i + 1}-18`,
    prefix: i % 2 ? "np_dev_" : "np_app_",
    lastFour: String(3410 + i * 84),
    last: ["4 min", "1 hour", "6 hours"][i],
    revoked: i === 4 ? "2026-10-07" : undefined,
  };
});
export default function Sample() {
  const [keys, set] = useState(initial);
  return (
    <ApiKeys
      keys={keys}
      permissions={permissions}
      quota={{ max: 700000, days: 31, elapsed: 8, reset: "2027-02-01", previous: 103800 }}
      onRevoke={(id) => set(keys.map((x) => (x.id === id ? { ...x, revoked: today() } : x)))}
      onCreate={(label, options) => {
        const demo = `example_${crypto.randomUUID()}`;
        set([
          {
            id: crypto.randomUUID(),
            label,
            lastFour: demo.slice(-4),
            prefix: "example_",
            requests: 0,
            owner: "Ira Neal",
            created: today(),
            environment: options?.environment,
            scopes: options?.scopes,
            expires: options?.days ? addDays(today(), options.days) : undefined,
          },
          ...keys,
        ]);
        return demo;
      }}
    />
  );
}
