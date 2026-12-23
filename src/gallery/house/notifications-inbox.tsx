import { useState } from "react";
import { NotificationsInbox, type Notice } from "@/house/assistant/notifications-inbox";
import { addDays, today } from "@/house/format";

export default function NoticesSample() {
  const [muted, mute] = useState<readonly string[]>([]);
  const [notices, setNotices] = useState<Notice[]>([
    { id: "one", at: `${today()}T10:20Z`, text: "Pia mentioned you in Pier repairs", kind: "mention", read: false },
    { id: "two", at: `${today()}T08:15Z`, text: "You now own the gate inspection", kind: "assignment", read: false },
    { id: "three", at: `${addDays(today(), -1)}T14:10Z`, text: "The launch date moved to May", kind: "update", read: true },
  ]);
  return <NotificationsInbox className="mx-auto w-full max-w-3xl" notices={notices} muted={muted} onMute={mute}
    kinds={[{ id: "mention", label: "Mentions" }, { id: "assignment", label: "Assignments" }, { id: "update", label: "Updates" }]}
    onRead={(id, read) => setNotices((current) => current.map((item) => item.id === id ? { ...item, read } : item))} />;
}
