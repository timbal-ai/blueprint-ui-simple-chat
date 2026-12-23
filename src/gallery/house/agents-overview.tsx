import { useState } from "react";
import { AgentsOverview, type AgentRun } from "@/house/assistant/agents-overview";

const runs: AgentRun[] = [
  { id: "1", agent: "Dispatch", task: "Plan the eastern route", state: "running", retries: 0, entries: [
    { id: "1", at: "2026-05-12T07:34Z", text: "Loaded 19 stops" }, { id: "2", at: "2026-05-12T07:35Z", text: "Checking delivery windows" },
  ] },
  { id: "2", agent: "Mail desk", task: "Review a replacement request", state: "waiting", retries: 0, request: { label: "Review draft", href: "/gallery/house/support-inbox" }, entries: [
    { id: "1", at: "2026-05-12T07:23Z", text: "Order found" }, { id: "2", at: "2026-05-12T07:26Z", text: "Draft ready for review" },
  ] },
  { id: "3", agent: "Stock keeper", task: "Recount spare parts", state: "failed", retries: 1, entries: [
    { id: "1", at: "2026-05-12T07:20Z", text: "Warehouse connection timed out" }, { id: "2", at: "2026-05-12T07:22Z", text: "Second attempt timed out" },
  ] },
];

export default function FleetSample() {
  const [items, setItems] = useState(runs);
  return <AgentsOverview label="Morning shift" className="mx-auto w-full max-w-4xl" runs={items} credits={{ limit: 5000, used: 3120 }}
    onRetry={(id) => setItems(items.map((run) => run.id !== id ? run : { ...run, state: "running", retries: run.retries + 1,
      entries: [...run.entries, { id: "3", at: new Date().toISOString(), text: "Reconnected to warehouse" }] }))} />;
}
