import { useState } from "react";
import { AiUsageDashboard } from "@/house/usage/ai-usage-dashboard";

export default function Sample() {
  const [selected, select] = useState("loft");
  const [preferred, prefer] = useState("loft");
  const [threshold, alertAt] = useState(75);
  const [plus, upgrade] = useState(false);
  const [reset] = useState(() => new Date(Date.now() + 6482000).toISOString());
  return (
    <AiUsageDashboard
      label="Assistant usage"
      subtitle="Elm Dispatch · December 1–19 · Four workflows, three models"
      plan={plus ? "Studio Plus" : "Studio"}
      upgrade={
        plus
          ? undefined
          : { description: "Switch this preview to Studio Plus with double the message quota?", onConfirm: () => upgrade(true) }
      }
      models={[
        { id: "loft", label: "Loft", description: "Complex planning", allowance: plus ? 360 : 180, used: 131 },
        { id: "brook", label: "Brook", description: "General writing", allowance: plus ? 1200 : 600, used: 213 },
        { id: "ash", label: "Ash", description: "Quick lookups", allowance: plus ? 3000 : 1500, used: 422 },
      ]}
      selected={selected}
      onModel={select}
      resetsAt={reset}
      elapsed={19}
      days={31}
      alert={threshold}
      onAlert={alertAt}
      budget={62000}
      allocations={[
        {
          label: "Route checks",
          team: "Dispatch",
          tokens: 11820000,
          limit: 16000000,
          charges: { loft: 13992, brook: 1410, ash: 271 },
        },
        { label: "Parcel updates", team: "Care", tokens: 7110000, limit: 12000000, charges: { brook: 3622, ash: 154 } },
        { label: "Stock review", team: "Dispatch", tokens: 9740000, limit: 12000000, charges: { loft: 13710, brook: 1750 } },
        { label: "Call notes", team: "Sales", tokens: 3810000, limit: 9000000, charges: { ash: 810, brook: 1021 } },
      ]}
      activity={[
        { kind: "limit", label: "Added capacity for route checks", actor: "Ada Pine", date: "2026-12-17" },
        { kind: "model", label: "Moved call notes to Ash", actor: "Ori Hill", date: "2026-12-13" },
        { kind: "report", label: "Shared the monthly summary", actor: "Ina Moss", date: "2026-12-04" },
        { kind: "limit", label: "Set the dispatch allowance", actor: "Ada Pine", date: "2026-12-01" },
      ]}
      comparison={{
        agent: "Parcel updates",
        prompt: "Explain how to collect a delivery after the shop closes.",
        preferred,
        onPrefer: prefer,
        replies: [
          {
            model: "loft",
            answer: "The shop closes at six. Choose the outdoor locker in your tracking link and we’ll send a collection code.",
            tokens: 29,
            elapsedMs: 3120,
            micros: 725,
          },
          {
            model: "brook",
            answer: "Need a later pickup? Select the 24-hour locker from tracking. Your access code will arrive by text.",
            tokens: 26,
            elapsedMs: 1720,
            micros: 234,
          },
        ],
      }}
    />
  );
}
