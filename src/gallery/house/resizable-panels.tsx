import { useState } from "react";
import { ResizablePanels } from "@/house/layout/resizable-panels";
import { cn } from "@/lib/utils";

export default function Sample() {
  const notes = [
    {
      folder: "Inbox",
      name: "Eva Bell",
      subject: "Proofs ready",
      body: "The covers are on the light table. Can you check the spine before the courier arrives at noon?",
    },
    {
      folder: "Inbox",
      name: "Milo Wells",
      subject: "Friday delivery",
      body: "The last two cartons will arrive at reception on Friday morning.",
    },
    {
      folder: "Archive",
      name: "Ada Lin",
      subject: "Paper samples",
      body: "We have enough cotton stock for the run. No need to reorder.",
    },
  ];
  const [note, select] = useState(notes[0]);
  return (
    <ResizablePanels
      name="print-mail"
      panes={[
        {
          label: "Folders",
          initial: 22,
          min: 16,
          content: (
            <div className="p-2">
              {["Inbox", "Archive"].map((folder) => (
                <button
                  key={folder}
                  className={cn(
                    "block min-h-11 w-full rounded-xl px-3 text-left hover:bg-fill",
                    note.folder === folder && "bg-fill",
                  )}
                  onClick={() => select(notes.find((n) => n.folder === folder)!)}
                >
                  {folder}
                </button>
              ))}
            </div>
          ),
        },
        {
          label: "Messages",
          initial: 32,
          min: 22,
          content: (
            <div className="p-2">
              {notes
                .filter((n) => n.folder === note.folder)
                .map((n) => (
                  <button
                    key={n.name}
                    className={cn("block w-full rounded-xl p-3 text-left hover:bg-fill", n === note && "bg-fill")}
                    onClick={() => select(n)}
                  >
                    {n.name}
                    <span className="block text-xs text-ink-secondary">{n.subject}</span>
                  </button>
                ))}
            </div>
          ),
        },
        {
          label: "Reading pane",
          initial: 46,
          min: 30,
          content: (
            <article className="p-4">
              <h3 className="mb-3 font-medium">{note.subject}</h3>
              <p className="text-sm text-ink-secondary">{note.body}</p>
            </article>
          ),
        },
      ]}
    />
  );
}
