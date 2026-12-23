import { useState } from "react";
import { SecuritySettings } from "@/house/access/security-settings";
import { today } from "@/house/format";
export default function Sample() {
  const [enabled, enable] = useState(true),
    [policy, setPolicy] = useState({ notify: true, idle: true }),
    [age, reset] = useState(108),
    [count, setCount] = useState(6);
  const [keys, setKeys] = useState([
    { id: "a", label: "Studio laptop", detail: "Device vault · Enrolled May 12 · Used this morning" },
    { id: "b", label: "Field phone", detail: "Mobile vault · Enrolled Jul 8 · Used Dec 21" },
  ]);
  const [sessions, set] = useState(
    ["Studio laptop", "Field phone", "Review tablet", "Guest browser"].map((label, i) => ({
      id: label,
      label,
      current: i === 0,
      flagged: i === 3,
      kind: (["computer", "mobile", "mobile", "browser"] as const)[i],
      reason: i === 3 ? "New location" : undefined,
      detail: [
        "Bristol · Desktop · 192.0.2.7",
        "Bristol · Mobile · 192.0.2.8",
        "Bath · Browser · 192.0.2.9",
        "Oslo · Browser · 192.0.2.10",
      ][i],
      lastSeen: `2026-12-${23 - i}T10:28:00Z`,
    })),
  );
  function add(label: string) {
    setKeys([...keys, { id: crypto.randomUUID(), label, detail: "Registered just now" }]);
  }
  return (
    <SecuritySettings
      email="ira@northpier.example"
      twoStep={enabled}
      onTwoStep={enable}
      passkeys={keys}
      sessions={sessions}
      onAdd={() => add("New device")}
      onRegister={add}
      onRemove={(id) => setKeys(keys.filter((x) => x.id !== id))}
      onSignOut={(id) => set(sessions.filter((x) => x.id !== id))}
      onSignOutOthers={() => set(sessions.filter((x) => x.current))}
      policy={policy}
      onPolicy={setPolicy}
      password={{ age, changed: age ? "2026-09-06" : today(), expired: age > 90, change: () => reset(0) }}
      factors={[
        { id: "app", label: "Authenticator · Primary", detail: "Enrolled May 12 · Used yesterday" },
        { id: "sms", label: "SMS · Backup", detail: "•••• 5087" },
      ]}
      recovery={{
        remaining: count,
        total: 8,
        date: count === 8 ? today() : "2026-05-12",
        replace: async () => {
          setCount(8);
          return Array.from({ length: 8 }, () => `demo-${crypto.randomUUID().slice(0, 6)}`);
        },
      }}
      history={[
        "Passkey verified",
        "Authenticator verified",
        "Unrecognized device",
        "Password rejected",
        "Browser verification",
        "Mobile passkey",
      ].map((label, i) => ({
        id: label,
        label,
        at: `2026-12-${23 - i}T08:09:00Z`,
        allowed: i !== 3,
        flagged: i === 2,
        detail: ["Bristol · Laptop", "Bristol · Phone", "Oslo · Browser", "Oslo · Browser", "Bath · Tablet", "Bristol · Phone"][i],
      }))}
    />
  );
}
