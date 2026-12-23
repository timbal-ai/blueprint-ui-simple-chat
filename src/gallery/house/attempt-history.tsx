import { useState } from "react";
import { AttemptHistory, type Attempt } from "@/house/delivery/attempt-history";

export default function AttemptSample() {
  const [attempts, setAttempts] = useState<Attempt[]>([
    { id: "1", at: "2026-12-22T10:00:00Z", label: "Connection timeout after 10 s", response: "No response", ok: false },
    { id: "2", at: "2026-12-22T10:05:00Z", label: "503 · Service unavailable", response: "Worker unavailable", ok: false },
    { id: "3", at: "2026-12-22T10:15:00Z", label: "429 · Rate limit exceeded", response: "Retry-After: 120\nInbound queue at capacity", ok: false },
  ]);
  return (
    <AttemptHistory className="mx-auto w-full max-w-lg" label="Webhook · order.paid" eventId="evt_7198" attempts={attempts}
      onRetry={id => setAttempts(current => [...current, {
        id: `${id}-4`, at: "2026-12-22T10:19:00Z", label: "202 · Accepted", response: `Queued ${id}`, ok: true,
      }])}
    />
  );
}
