import { useState } from "react";
import { num } from "@/house/format";
import { CsvImport, type ImportField } from "@/house/data/csv-import";

const fields: ImportField[] = [
  { id: "name", label: "Name", required: true, aliases: ["Artist"] },
  {
    id: "email",
    label: "Email",
    required: true,
    aliases: ["Mailbox"],
    check: (value) => (/^\S+@\S+\.\S+$/.test(value) ? undefined : "Enter a complete address"),
  },
  { id: "studio", label: "Studio" },
  { id: "role", label: "Discipline" },
  {
    id: "pass",
    label: "Pass",
    check: (value) => (["Crew", "Guest", "Artist"].includes(value) ? undefined : "Unknown pass"),
    suggest: (value) => (value === "Gust" ? "Guest" : undefined),
  },
  {
    id: "guests",
    label: "Guests",
    check: (value) => (/^\d+$/.test(value) ? undefined : "Use a whole number"),
    suggest: (value) => (value === "one" ? "1" : undefined),
  },
  { id: "arrival", label: "Arrival" },
  { id: "phone", label: "Phone" },
];
const artists = [
  "Uma Finn",
  "Pia Sol",
  "Lee Cole",
  "Erin Fay",
  "Max Thor",
  "Ona Vega",
  "Ira Bell",
  "Jai Lu",
  "Sam Finch",
  "Ana Ríos",
  "Will Lee",
  "June Alba",
  "Ari Moss",
  "Eva Ruiz",
  "Sol Li",
  "Lena Ford",
  "Peter Fox",
  "Milo King",
  "Kim Scott",
  "Eva Trent",
];
const source = [
  "Artist,Mailbox,Studio,Discipline,Pass,Guests,Arrival,Notes",
  ...artists.map((name, i) =>
    [
      i === 7 ? "" : name,
      `${name.split(" ")[0].toLowerCase()}${i}@example${i === 1 ? "" : ".org"}`,
      ["Lighthouse", "Port", "Swell"][i % 3],
      ["Sound", "Camera", "Producer"][i % 3],
      i === 4 ? "Gust" : i % 2 ? "Crew" : "Artist",
      i === 9 ? "one" : i % 3,
      `2026-06-${10 + (i % 4)}`,
      i % 2 ? "Evening ferry" : "Pier access",
    ].join(","),
  ),
].join("\n");

export default function CsvImportSample() {
  const [records, setRecords] = useState(new Map(["uma0@example.org", "erin3@example.org"].map((email) => [email, { email }])));
  const [last, setLast] = useState(0);
  return (
    <div className="w-full space-y-3">
      {!!last && (
        <p role="status">
          {num(last)} imported · {num(records.size)} festival passes on file
        </p>
      )}
      <CsvImport
        label="Festival pass list"
        fields={fields}
        unit={["pass", "passes"]}
        initial={{ name: "harbour-guests.csv", source }}
        exists={(row) => records.has(row.email)}
        onImport={(rows) => {
          const next = new Map(records);
          rows.forEach((row) => next.set(row.email, { ...row, email: row.email }));
          setRecords(next);
          setLast(rows.length);
        }}
      />
    </div>
  );
}
