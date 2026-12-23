import { useState } from "react";
import { ParagraphMerge } from "@/house/files/paragraph-merge";

export default function MergeSample() {
  const [saved, setSaved] = useState<{ id: string; text: string }[]>([]);
  return (
    <div className="w-full">
      {saved.length ? (
        <article className="space-y-3">
          <h3>Saved field guide</h3>
          {saved.map((row) => (
            <p key={row.id}>{row.text}</p>
          ))}
        </article>
      ) : (
        <ParagraphMerge
          label="Field guide · Revision 7"
          subtitle="Reconnected · Jo Bell edited the guide at 08:15 while you were away"
          paragraphs={[
            {
              id: "a",
              base: "Meet on the north pier at sunrise to test the hydrophones before the tide turns.",
              local: "Meet on the north pier at sunrise to test the hydrophones before the tide turns.",
              remote: "Meet on the north pier an hour before sunrise to test the hydrophones before the tide turns.",
            },
            {
              id: "b",
              authors: { local: "You", remote: "Jo Bell" },
              base: "Collect the recorder from the studio at seven and check both battery packs.",
              local: "Collect the recorder from the boathouse at six and check both battery packs.",
              remote: "Collect the recorder from the sound desk at five and check both battery packs.",
            },
            {
              id: "c",
              base: "Return by noon and back up all recordings before leaving the boat.",
              local: "Return before the noon ferry and back up all recordings before leaving the boat.",
              remote: "Return by noon and back up all recordings before leaving the boat.",
            },
          ]}
          onSave={setSaved}
        />
      )}
    </div>
  );
}
