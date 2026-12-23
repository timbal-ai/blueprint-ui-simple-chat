import { useState } from "react";
import { NoResults } from "@/house/access/no-results";
import type { SearchDocument } from "@/house/access/recovery-model";
import { addDays, today } from "@/house/format";
import { Dialog } from "@/house/controls/dialog";

const docs = [
  "Depot opening checklist",
  "Winter depot opening",
  "Depot opening notes",
  "Depot opening timeline",
  "Opening hours",
  "Depot equipment",
  "Opening rota",
  "Forklift procedures",
  "Site review",
  "Dispatch handbook",
  "Shift change",
  "Incident protocol",
  "Storage map",
  "Keys and passes",
  "Fuel charges",
  "Van maintenance",
].map((title, i) => ({
  id: title,
  title,
  kind: ["Manual", "Plan", "Plan", "Minutes", "Plan", "Plan", "Minutes"][i] ?? "Manual",
  archived: i === 2,
  date: addDays(today(), [-7, -54, -9, -42][i] ?? -i),
  owner: ["Jo Vale", "Max Luna", "Nina Vega"][i % 3],
  body: `${title} · North yard. Check with the shift lead before changing the dispatch rota.`,
}));
export default function SearchSample() {
  const [recent, set] = useState(docs.slice(7, 10).map((x) => x.id));
  const [doc, open] = useState<SearchDocument>();
  return (
    <>
      <NoResults
        title="Crew library"
        description="Search titles, authors and document text."
        initialQuery="depot opening"
        initialKind="Plan"
        documents={docs}
        recent={recent}
        onOpen={(d) => {
          open(d);
          set([d.id, ...recent.filter((x) => x !== d.id)].slice(0, 3));
        }}
      />
      <Dialog
        open={!!doc}
        title={doc?.title ?? ""}
        onOpenChange={(v) => {
          if (!v) open(undefined);
        }}
      >
        {doc?.body}
      </Dialog>
    </>
  );
}
