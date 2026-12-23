import { useState } from "react";
import { ParagraphMerge } from "@/house/files/paragraph-merge";

export default function MergeSample() {
  const [saved,setSaved] = useState<{id:string;text:string}[]>([]);
  return <div className="mx-auto w-full max-w-xl">
    {saved.length ? <article className="space-y-3"><h3>Saved field guide</h3>{saved.map(row => <p key={row.id}>{row.text}</p>)}</article> :
      <ParagraphMerge label="Field guide" paragraphs={[
        { id:"a",base:"Start early.",local:"Start early.",remote:"Meet on the north pier before sunrise." },
        { id:"b",base:"Bring the recorder.",local:"Pack two recorders and spare batteries.",remote:"Collect the recorder from the studio." },
        { id:"c",base:"Return by noon.",local:"Return before the noon ferry.",remote:"Return by noon." },
      ]} onSave={setSaved} />}
  </div>;
}
