import { useState } from "react";
import { LinkRepair } from "@/house/files/link-repair";

const retired = "/studio/old-guide";
export default function RepairSample() {
  const [links,setLinks] = useState([
    { id:"a", before:"Start with the ",anchor:"studio guide",after:" for recording permissions.",href:retired },
    { id:"b", before:"The ",anchor:"equipment checklist",after:" covers all three kits.",href:retired },
    { id:"c", before:"Review the ",anchor:"field notes",after:" before booking a boat.",href:retired },
  ]);
  return <LinkRepair label="Handbook references" className="mx-auto w-full max-w-xl" retired={retired} replacement="/gallery/house/document-review"
    references={links} onChange={({ids,from,to}) => setLinks(rows => rows.map(row => ids.includes(row.id) && row.href === from ? {...row,href:to} : row))} />;
}
