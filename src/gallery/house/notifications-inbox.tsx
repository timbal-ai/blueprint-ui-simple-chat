import { AtSign, ClipboardCheck, Pencil } from "@/house/icons";
import { useState } from "react";
import { NotificationsInbox, type Notice } from "@/house/assistant/notifications-inbox";
import { addDays, today } from "@/house/format";
import { team } from "./people-data";
const kinds = ["Mentions", "Tasks", "Changes"].map((label, i) => ({
  id: label,
  label,
  icon: [AtSign, ClipboardCheck, Pencil][i],
}));
export default function AlertsSample() {
  const [muted, mute] = useState<readonly string[]>([]),
    [quiet, change] = useState(true);
  const [notices, set] = useState<Notice[]>(() =>
    [
      "asked for your review",
      "assigned you the cover proof",
      "updated the print run",
      "tagged you in the credits",
      "requested a new estimate",
      "moved the release",
      "shared a colour test",
      "assigned you the guest list",
      "approved the new masthead",
      "commented on the map",
      "sent a delivery checklist",
      "archived the old layout",
      "asked about stock",
      "assigned you the poster run",
      "confirmed the venue",
    ].map((text, i) => ({
      id: String(i),
      actor: team[i],
      text,
      kind: kinds[i % 3].id,
      context: ["Spring issue", "Studio fair", "Autumn catalogue"][Math.floor(i / 5)],
      read: i > 6,
      quote:
        i === 0
          ? "Can you sign off on the revised spine width?"
          : i === 3
            ? "Please check the spelling of the last photographer’s name."
            : undefined,
      due: i % 3 === 1 ? addDays(today(), i + 2) : undefined,
      before: i === 2 ? "Trial" : undefined,
      after: i === 2 ? "Production" : undefined,
      at: `${addDays(today(), -Math.floor(i / 4))}T${14 - (i % 4)}:17:00`,
    })),
  );
  function mark(ids: readonly string[], read: boolean) {
    set((old) => old.map((n) => (ids.includes(n.id) ? { ...n, read } : n)));
  }
  return (
    <NotificationsInbox
      subtitle="Estuary Editions · Studio and editorial updates"
      kinds={kinds}
      notices={notices}
      muted={muted}
      onMute={mute}
      onRead={(id, read) => mark([id], read)}
      onReadMany={mark}
      quiet={{ enabled: quiet, hours: "21:00 – 07:30", change }}
      retentionDays={60}
    />
  );
}
