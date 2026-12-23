import { useState } from "react";
import { LinkRepair } from "@/house/files/link-repair";

const retired = "https://studio.example.org/archive/field-guide";
export default function RepairSample() {
  const [links, setLinks] = useState([
    {
      id: "a",
      section: "Licensing › On location",
      before: "Start with the ",
      anchor: "studio guide",
      after: " for recording permissions.",
      href: retired,
    },
    {
      id: "b",
      section: "Studio › Sound",
      before: "The ",
      anchor: "equipment checklist",
      after: " covers all three kits.",
      href: retired,
    },
    {
      id: "c",
      section: "Travel › Charter",
      before: "Review the ",
      anchor: "field notes",
      after: " before booking a boat.",
      href: retired,
    },
  ]);
  return (
    <LinkRepair
      label="Handbook references"
      subtitle="The field guide moved to the library"
      oldTitle="Location guide, first edition"
      newTitle="Field recording handbook"
      retired={retired}
      replacement="https://studio.example.org/library/recording"
      references={links}
      onChange={({ ids, from, to }) =>
        setLinks((rows) => rows.map((row) => (ids.includes(row.id) && row.href === from ? { ...row, href: to } : row)))
      }
    />
  );
}
