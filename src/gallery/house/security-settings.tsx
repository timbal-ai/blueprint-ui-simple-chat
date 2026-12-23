import { useState } from "react";
import { SecuritySettings } from "@/house/access/security-settings";
import { num } from "@/house/format";

export default function SecuritySample() {
  const [enabled, setEnabled] = useState(true);
  const [passkeys, setPasskeys] = useState([{ id: "desk", label: "Office laptop" }]);
  const [sessions, setSessions] = useState([
    { id: "a", label: "Desktop · Porto", lastSeen: "2026-12-22T14:15:00Z", current: true },
    { id: "b", label: "Mobile · Madrid", lastSeen: "2026-12-20T09:33:00Z" },
  ]);
  return <SecuritySettings twoStep={enabled} onTwoStep={setEnabled} passkeys={passkeys} sessions={sessions}
    onAdd={() => setPasskeys([...passkeys, { id: crypto.randomUUID(), label: `Device ${num(passkeys.length + 1)}` }])}
    onRemove={(id) => setPasskeys(passkeys.filter((item) => item.id !== id))}
    onSignOut={(id) => setSessions(sessions.filter((item) => item.id !== id))}
    history={[
      { id: "one", label: "Porto · Passkey", at: "2026-12-22T08:15:00Z", allowed: true },
      { id: "two", label: "Bilbao · Password", at: "2026-12-21T21:00:00Z", allowed: false },
    ]} />;
}
