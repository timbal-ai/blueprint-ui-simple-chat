import { useState } from "react";
import { RetryCosts, type RetryCost } from "@/house/delivery/retry-costs";

export default function RetrySample() {
  const [items, setItems] = useState<RetryCost[]>([
    {
      id: "login",
      team: "Access",
      last: "2026-12-22",
      file: "spec/login.test.ts",
      label: "Session survives refresh",
      runs: 120,
      recovered: 18,
      retries: 22,
      minutes: 68,
      paused: false,
    },
    {
      id: "search",
      team: "Discover",
      last: "2026-12-21",
      file: "spec/search.test.ts",
      label: "Search updates on input",
      runs: 240,
      recovered: 12,
      retries: 13,
      minutes: 19,
      paused: false,
    },
    {
      id: "upload",
      team: "Storage",
      last: "2026-12-20",
      file: "spec/upload.test.ts",
      label: "Upload resumes offline",
      runs: 80,
      recovered: 8,
      retries: 14,
      minutes: 42,
      paused: false,
    },
    {
      id: "chat",
      team: "Messaging",
      last: "2026-12-19",
      file: "spec/chat.test.ts",
      label: "Unread count resets",
      runs: 150,
      recovered: 3,
      retries: 5,
      minutes: 7,
      paused: false,
    },
    {
      id: "track",
      team: "Orders",
      last: "2026-12-20",
      file: "spec/status.test.ts",
      label: "Shipment status updates",
      runs: 145,
      recovered: 11,
      retries: 16,
      minutes: 76,
      paused: false,
    },
  ]);
  return (
    <RetryCosts
      label="Flaky tests · 7 days"
      context="Main branch and reviews · Dec 16–22"
      items={items}
      pauseLabel="Quarantine"
      onPause={(id, paused) => setItems((current) => current.map((item) => (item.id === id ? { ...item, paused } : item)))}
    />
  );
}
