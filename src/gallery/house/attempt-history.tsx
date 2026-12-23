import { useState } from "react";
import { AttemptHistory, type Attempt } from "@/house/delivery/attempt-history";
export default function AttemptSample() {
  const [attempts, setAttempts] = useState<Attempt[]>([
    {
      id: "first",
      at: "2026-12-22T10:00:00Z",
      label: "504 · Gateway timeout",
      response: "Deadline exceeded",
      durationMs: 8000,
      reason: "The inventory gateway did not reply in time.",
      ok: false,
    },
    {
      id: "second",
      at: "2026-12-22T10:05:00Z",
      label: "429 · Rate limited",
      response: JSON.stringify({ message: "Inbound queue full", retry_in_seconds: 120 }, null, 2),
      durationMs: 148,
      reason: "The listener asked for a two-minute pause.",
      ok: false,
    },
  ]);
  return (
    <AttemptHistory
      label="Webhook · stock.reserved"
      eventId="evt_7198"
      attempts={attempts}
      request={{
        created: "2026-12-22T09:59:59Z",
        endpoint: "POST inventory.example.org/hooks/stock",
        timeout: "8 s",
        policy: "6 attempts within 24 h",
        payload: { event: "stock.reserved", id: "evt_7198", stock: { sku: "LG-42", units: 12, location: "West" } },
      }}
      schedule={{ next: "2026-12-22T10:20:00Z", remaining: 4, last: "2026-12-23T09:59:00Z" }}
      onRetry={(id) =>
        setAttempts((current) => [
          ...current,
          {
            id: "retry",
            at: "2026-12-22T10:11:00Z",
            label: "202 · Accepted",
            manual: true,
            durationMs: 97,
            response: JSON.stringify({ queued: id }, null, 2),
            ok: true,
          },
        ])
      }
    />
  );
}
