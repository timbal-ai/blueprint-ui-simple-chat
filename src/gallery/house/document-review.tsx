import { useState } from "react";
import { DocumentReview, type PinnedNote, type Revision } from "@/house/files/document-review";
import { toggleReaction } from "@/house/record/discussion-model";

const viewer = "Pia Sol";
const versions: Revision[] = ["three mornings", "two mornings", "one morning", "a full week", "one evening"].map((length, i) => ({
  id: String(5 - i),
  author: i === 1 ? "Ana Ríos" : "Teo Costa",
  date: `2026-12-${20 - i}T12:00:00Z`,
  owner: viewer,
  audience: "Museum audio team",
  due: "2026-12-28",
  reviewers: [
    { name: "Ana Ríos", approved: true },
    { name: "Teo Costa", approved: true },
    { name: "Lio Reed", approved: false },
    { name: viewer, approved: false },
  ],
  paragraphs: [
    { id: "a", label: "Location", text: "Record the inlet at low tide from the north pier, clear of the ferry ramp." },
    { id: "b", label: "Schedule", text: `Allow ${length} to capture the birds before the first ferry.` },
    {
      id: "c",
      label: "Equipment",
      text: "Leave the second microphone on the seawall until the tide turns. Collect it before the harbour opens.",
    },
    { id: "d", label: "Safety", text: "Keep a lookout on the pier and call the skipper before launching the dinghy." },
    { id: "e", label: "Mix", text: "Use a short section of engine noise to bridge the two walks." },
    { id: "f", label: "Delivery", text: "Send a stereo master to the museum along with a transcript of each interview." },
  ],
}));

export default function ReviewSample() {
  const [revisions, setRevisions] = useState(versions);
  const [notes, setNotes] = useState<PinnedNote[]>([
    {
      id: "n",
      paragraph: "b",
      quote: "three mornings",
      author: "Ana Ríos",
      time: "Dec 19",
      text: "Can we keep a spare day for wind?",
      votes: 2,
      mine: false,
      replies: [{ id: "r", author: "Teo Costa", time: "Dec 20", text: "The marina can hold Thursday for us." }],
    },
    {
      id: "m",
      paragraph: "c",
      quote: "second microphone",
      time: "Dec 20",
      author: "Lio Reed",
      text: "I can collect it on Friday.",
      votes: 1,
      mine: true,
      reactions: [{ emoji: "✅", count: 1, mine: true }],
    },
    {
      id: "t",
      paragraph: "f",
      quote: "stereo master",
      time: "Dec 20",
      author: "Teo Costa",
      text: "Should I include separate stems?",
      votes: 1,
      mine: false,
    },
    {
      id: "o",
      paragraph: "a",
      quote: "north pier",
      time: "Dec 17",
      author: "Ana Ríos",
      text: "Permit confirmed.",
      votes: 1,
      mine: false,
      resolved: true,
    },
  ]);
  return (
    <DocumentReview
      label="Estuary recording plan"
      viewer={viewer}
      current={revisions[0]}
      history={revisions.slice(1)}
      notes={notes}
      onApprove={(id) =>
        setRevisions((rows) =>
          rows.map((row) =>
            row.id !== id
              ? row
              : {
                  ...row,
                  reviewers: row.reviewers?.map((person) => (person.name === viewer ? { ...person, approved: true } : person)),
                },
          ),
        )
      }
      onComment={(note) =>
        setNotes((rows) => [{ ...note, id: crypto.randomUUID(), author: viewer, votes: 0, mine: false, time: "Now" }, ...rows])
      }
      onReact={({ id, agree }) =>
        setNotes((rows) =>
          rows.map((row) => (row.id !== id ? row : { ...row, mine: agree, votes: row.votes + Number(agree) - Number(row.mine) })),
        )
      }
      onResolve={({ thread, resolved }) =>
        setNotes((rows) => rows.map((row) => (row.id === thread ? { ...row, resolved } : row)))
      }
      onReply={({ thread, text, id }) =>
        setNotes((rows) =>
          rows.map((row) =>
            row.id === thread ? { ...row, replies: [...(row.replies ?? []), { id, text, time: "Now", author: viewer }] } : row,
          ),
        )
      }
      onUndoReply={(id) =>
        setNotes((rows) => rows.map((row) => ({ ...row, replies: row.replies?.filter((reply) => reply.id !== id) })))
      }
      onReaction={({ id, emoji }) =>
        setNotes((rows) =>
          rows.map((row) =>
            row.id === id
              ? { ...row, reactions: toggleReaction(row.reactions ?? [{ emoji: "👍", count: row.votes, mine: row.mine }], emoji) }
              : {
                  ...row,
                  replies: row.replies?.map((reply) =>
                    reply.id === id ? { ...reply, reactions: toggleReaction(reply.reactions ?? [], emoji) } : reply,
                  ),
                },
          ),
        )
      }
      onRestore={(id) => {
        setRevisions([
          {
            ...revisions.find((item) => item.id === id)!,
            reviewers: revisions[0].reviewers?.map((row) => ({ ...row, approved: false })),
            id: String(revisions.length + 1),
            author: viewer,
            date: new Date().toISOString(),
          },
          ...revisions,
        ]);
        setNotes([]);
      }}
    />
  );
}
