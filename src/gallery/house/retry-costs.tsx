import { useState } from "react";
import { RetryCosts, type RetryCost } from "@/house/delivery/retry-costs";

export default function RetrySample() {
  const [items, setItems] = useState<RetryCost[]>([
    { id: "login", label: "Session survives refresh", runs: 120, recovered: 18, retries: 22, minutes: 68, paused: false },
    { id: "search", label: "Search updates on input", runs: 240, recovered: 12, retries: 13, minutes: 19, paused: false },
    { id: "upload", label: "Upload resumes offline", runs: 80, recovered: 8, retries: 14, minutes: 42, paused: false },
    { id: "chat", label: "Unread count resets", runs: 150, recovered: 3, retries: 5, minutes: 7, paused: false },
  ]);
  return (
    <RetryCosts label="Flaky tests · 7 days" className="mx-auto w-full max-w-2xl" items={items} pauseLabel="Quarantine"
      onPause={(id, paused) => setItems(current => current.map(item => item.id === id ? { ...item, paused } : item))}
    />
  );
}
