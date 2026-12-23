import { useState } from "react";
import { NotificationSettings, type DeliveryPreferences } from "@/house/access/notification-settings";
const events = [
  "Direct replies",
  "New tasks",
  "Proof requests",
  "Thread updates",
  "Crew changes",
  "Call times",
  "Account access",
  "New invoices",
].map((label, i) => ({
  id: String(i),
  label,
  group: ["Assignments", "Following", "Workspace"][Math.floor(i / 3)],
  weekly: [9, 7, 3, 16, 11, 8, 2, 2][i],
  mandatory: i === 6,
  bundle: i === 3 || i === 4,
}));
export default function Sample() {
  const currentTime = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", minute: "2-digit" }).format(
    new Date(),
  );
  const [hour, minute] = currentTime.split(":").map(Number);
  const [value, set] = useState<DeliveryPreferences>({
    channels: Object.fromEntries(events.map((e, i) => [e.id, [i !== 2, i % 2 === 0, i % 3 === 0]])),
    connected: true,
    quiet: true,
    from: "21:30",
    until: "06:30",
    weekdays: false,
    security: true,
    digest: true,
    day: 1,
    at: "08:45",
    skip: true,
  });
  return (
    <NotificationSettings
      value={value}
      onSave={set}
      events={events}
      channels={[
        { label: "Email", detail: "ira@northpier.example" },
        { label: "Push", detail: "Desktop and mobile" },
        { label: "Slack", detail: "@ira_n · North Pier" },
      ]}
      hours={[1, 0, 1, 0, 0, 1, 2, 5, 6, 10, 8, 8, 4, 7, 9, 12, 8, 7, 5, 3, 3, 2, 1, 0]}
      projects={[
        { label: "Harbour", count: 14 },
        { label: "Spring film", count: 8 },
        { label: "Archive", count: 5 },
      ]}
      zone="Europe/London"
      currentHour={hour + minute / 60}
      currentTime={currentTime}
    />
  );
}
