import { useState } from "react";
import { Discussion, type DiscussionComment } from "@/house/record/discussion";
import { toggleReaction } from "@/house/record/discussion-model";

export default function DiscussionSample() {
  const [resolved, setResolved] = useState(false);
  const [comments, setComments] = useState<DiscussionComment[]>([
    { id: "a", author: "Jo Park", time: "10:14", text: "Can we print a proof on uncoated stock?", reactions: [{ emoji: "👍", count: 2 }] },
    { id: "b", author: "Ines Hill", time: "10:25", text: "@Jo Park I left two sheets by the press." },
  ]);
  return <Discussion className="mx-auto w-full max-w-lg" viewer="Ana Costa" people={["Jo Park", "Ines Hill", "Ana Costa"]}
    comments={comments} resolved={resolved} onResolve={setResolved} resolvedBy="Ana Costa"
    onReact={(id, emoji) => setComments(rows => rows.map(c => c.id === id ? { ...c, reactions: toggleReaction(c.reactions ?? [], emoji) } : c))}
    onReply={(text, id) => setComments(rows => [...rows, { id, text, author: "Ana Costa", time: "Just now" }])}
    onRestoreReply={(comment, index) => setComments(rows => [...rows.slice(0, index), comment, ...rows.slice(index)])}
    onUndoReply={id => setComments(rows => rows.filter(c => c.id !== id))} />;
}
