import { useState } from "react";

import { addDays } from "@/house/format";
import { SectionHeading } from "@/house/layout/panel";
import { DocumentList, type DocumentRow } from "@/house/record/document-list";
import { toast } from "@/house/controls/toast";

import { DOCUMENTS, TODAY } from "./record-parts-data";

/**
 * A technician's documents as a section of their page: the expired
 * certificate first with Renew, the licence that ends in 19 days, a form
 * still to sign; what is valid says only until when.
 */
export default function DocumentListSample() {
  const [documents, setDocuments] = useState(DOCUMENTS);
  const renew = (doc: DocumentRow) => {
    const replace = (next: DocumentRow) => setDocuments((current) => current.map((row) => row.id === doc.id ? next : row));
    replace({ ...doc, updated: TODAY, expires: addDays(TODAY, 365) });
    toast("Renewal recorded", { action: { label: "Undo", onClick: () => replace(doc) } });
  };
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-2">
      <SectionHeading title="Documents" />
      <DocumentList
        label="Documents of Marta Pons"
        documents={documents}
        today={TODAY}
        action={(doc, stand) => stand === "expired" || stand === "soon" ? { label: "Renew", onClick: () => renew(doc) } : null}
      />
    </div>
  );
}
