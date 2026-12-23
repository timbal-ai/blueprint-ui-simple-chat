import { useState } from "react";
import { WritingAssistant, type Revision } from "@/house/assistant/writing-assistant";

const opening: Revision = {
  id: "a", original: "It is our intention to provide the public with access.", reason: "Lead with an invitation.",
  alternatives: ["Join us in the garden this Saturday.", "The garden opens to visitors this Saturday.", "Public access begins this Saturday."],
};
const closing: Revision = { id: "b", original: "in the vicinity of", reason: "Use fewer words.", alternatives: ["near"] };

export default function WritingSample() {
  const [edits, save] = useState<Record<string, string | null | undefined>>({});
  const show = (edit: Revision) => edits[edit.id] === undefined ? edit : edits[edit.id] ?? edit.original;
  return <WritingAssistant className="mx-auto w-full max-w-4xl" label="The orchard reopens" tones={["Warm", "Neutral", "Formal"]}
    paragraphs={[[show(opening)], ["After a winter of pruning, the old apple trees are in bloom. Follow the lower path to see the new beehives."], ["Meet our gardeners ", show(closing), " the west gate at noon."]]}
    onDecide={(id, value) => save((current) => ({ ...current, [id]: value }))} />;
}
