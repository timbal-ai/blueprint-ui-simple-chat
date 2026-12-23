import { ProviderHealth } from "@/house/usage/provider-health";

export default function Sample() {
  return (
    <ProviderHealth
      label="Provider failovers"
      note="Past day"
      requests={46210}
      fallbacks={415}
      route={{ from: "Ember", to: "Cove", count: 282 }}
      columns={["429", "5xx"]}
      rows={[
        { label: "Cove", first: 0.0012, second: 0.0006 },
        {
          label: "Ember",
          first: 0.0345,
          second: 0.016,
          degraded: true,
          reason: "Rate limits and server errors triggered rerouting.",
          since: "11:46",
          history: [0.001, 0.0012, 0.003, 0.012, 0.008, 0.009, 0.017, 0.018, 0.016],
        },
        { label: "Vale", first: 0.0008, second: 0.0001 },
        { label: "Kite", first: 0.0014, second: 0.0005 },
      ]}
    />
  );
}
