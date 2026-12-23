import { useState } from "react";
import { KnowledgeSources, type KnowledgeSource } from "@/house/assistant/knowledge-sources";

export default function SourcesSample() {
  const [sources, setSources] = useState<KnowledgeSource[]>([
    { id: "1", label: "Workshop calendar", state: "ready", at: "2026-05-04T09:20Z", topics: ["Machine availability by shift", "Maintenance windows for both lathes"] },
    { id: "2", label: "Finishing guide.pdf", state: "failed", topics: [] },
    { id: "3", label: "Parts catalogue", state: "syncing", topics: ["Stock codes and compatible fittings"] },
  ]);
  return <KnowledgeSources className="mx-auto w-full max-w-lg" label="Workshop knowledge" sources={sources}
    onRetry={(id) => setSources(sources.map((source) => source.id === id ? { ...source, state: "ready", topics: ["Curing times for each finish"] } : source))} />;
}
