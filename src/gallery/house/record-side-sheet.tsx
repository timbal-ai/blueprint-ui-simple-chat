import { useState } from "react";
import { RecordSideSheet, type ServiceRequest } from "@/house/record/record-side-sheet";
import type { DiscussionComment } from "@/house/record/discussion";
import { toggleReaction } from "@/house/record/discussion-model";
import { time, today } from "@/house/format";
import { team, firms } from "./people-data";
const states = ["New", "Assigned", "On hold", "Closed"];
export default function DeskSample() {
  const [notes, setNotes] = useState<Record<string, DiscussionComment[]>>({});
  const [rows, set] = useState<ServiceRequest[]>(() =>
    [
      "Colour profiles missing in proofs",
      "CSV rejects accented names",
      "Late courier pickup",
      "Cannot approve from mobile",
      "Duplicate statement",
      "Artwork upload stalled",
      "Restore archived issue",
      "Missing receipt",
      "Reprint tracking",
    ].map((title, i) => ({
      title,
      id: `CS-${810 - i}`,
      company: firms[i],
      account: i % 2 ? "Press · 8 users" : "Studio · 35 users",
      customer: team[i + 6],
      state: states[[1, 0, 1, 0, 2, 1, 2, 3, 3][i]],
      level: (["urgent", "medium", "high", "high", "medium", "high", "low", "medium", "low"] as const)[i],
      priority: ["Urgent", "Routine", "High", "High", "Routine", "High", "Low", "Routine", "Low"][i],
      owner: i % 2 ? undefined : team[1 + (i % 3)],
      channel: "Mail",
      opened: today() + "T07:38:00",
      due: i === 2 ? "1h late" : i > 6 ? "Met" : i === 4 || i === 6 ? "Paused" : `${i + 1}h`,
      late: i === 2,
      history: [
        {
          id: "start",
          at: today() + "T08:40:00",
          title: "Initial review",
          who: team[2],
          body: i === 0 ? "Only coated stock is affected." : "Reproduced with the customer.",
          kind: "note",
        },
        { id: "received", at: today() + "T07:38:00", title: "Request received", who: team[i + 6] },
      ],
    })),
  );
  return (
    <RecordSideSheet
      viewer={team[0]}
      items={rows}
      states={states}
      resolved="Closed"
      onChange={(r, patch) => {
        const at = new Date().toISOString();
        set((old) =>
          old.map((t) =>
            t.id === r.id
              ? {
                  ...t,
                  ...patch,
                  late: patch.state ? false : t.late,
                  due: patch.state === "Closed" ? "Met" : patch.state === "On hold" ? "Paused" : patch.state ? "4h" : t.due,
                  history: [{ id: at, at, title: patch.state ?? patch.owner ?? "Unassigned", who: team[0] }, ...t.history],
                }
              : t,
          ),
        );
      }}
      discussion={(r) => {
        function write(change: (list: DiscussionComment[]) => DiscussionComment[]) {
          setNotes((old) => ({ ...old, [r.id]: change(old[r.id] ?? []) }));
        }
        return {
          viewer: team[0],
          people: team.slice(0, 6),
          comments: notes[r.id] ?? [],
          title: "Internal replies",
          onReply: (text, id) =>
            write((old) => [...old, { id, text, author: team[0], time: time(new Date().toISOString()) }]),
          onUndoReply: (id) => write((old) => old.filter((c) => c.id !== id)),
          onReact: (id, emoji) =>
            write((old) =>
              old.map((c) => (c.id === id ? { ...c, reactions: toggleReaction(c.reactions ?? [], emoji) } : c)),
            ),
        };
      }}
    />
  );
}
