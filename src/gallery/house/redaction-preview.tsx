import { useState } from "react";
import { RedactionPreview, type Redaction } from "@/house/files/redaction-preview";

const text = "Send the proofs for order P-781 to Ada Vale at ada@example.org before Friday.";
const ranges = [["P-781","[order]"],["Ada Vale","[name]"],["ada@example.org","[email]"]].map(([value,replacement]) => ({
  start:text.indexOf(value),end:text.indexOf(value)+value.length,replacement,
}));

export default function RedactionSample() {
  const [request,setRequest] = useState<Redaction[]>([]);
  return <div className="mx-auto w-full max-w-lg">
    <RedactionPreview label="Customer note" text={text} ranges={ranges} onRemove={setRequest} />
    {!!request.length && <p className="mt-3 text-body">Demo only · No server connected. Requested offsets: {request.map(row => `${row.start}–${row.end}`).join(", ")}</p>}
  </div>;
}
