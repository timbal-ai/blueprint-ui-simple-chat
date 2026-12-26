import { useState } from "react";
import { dayMonth, addDays, today } from "@/house/format";
import { SearchFilterBar } from "@/house/list/search-filter-bar";
import { shownRows, type TableField, type TableFilter } from "@/house/list/table-filter";

interface Mooring {
  id: string;
  boat: string;
  pier: string;
  state: string;
  until: string;
}
const MOORINGS: Mooring[] = ["Alcyon", "Brisa", "Corvo", "Dorada", "Estela", "Faro"].map((boat, index) => ({
  id: `M-${index + 1}`,
  boat,
  pier: ["North", "South"][index % 2],
  state: ["Moored", "Out", "Reserved"][index % 3],
  until: addDays(today(), index + 2),
}));
const options = (key: "pier" | "state") => [...new Set(MOORINGS.map((row) => row[key]))].map((value) => ({ value, label: value }));
const FIELDS: TableField<Mooring>[] = [
  { id: "pier", label: "Pier", options: options("pier"), value: (row) => row.pier },
  { id: "state", label: "State", options: options("state"), value: (row) => row.state },
  { id: "until", label: "Until", kind: "date", value: (row) => row.until },
];

export default function SearchFilterBarSample() {
  const [query, search] = useState("");
  const [filters, filter] = useState<TableFilter[]>([]);
  const found = shownRows(MOORINGS, { search: { text: (row) => `${row.boat} ${row.id}` }, fields: FIELDS, filters, query, sort: null });
  return (
    <div className="mx-auto w-full max-w-2xl space-y-3">
      <SearchFilterBar fields={FIELDS} filters={filters} onFiltersChange={filter} query={query} onQueryChange={search} />
      <ul className="grid gap-3 @lg:grid-cols-3 sm:grid-cols-3">
        {found.map((row) => (
          <li key={row.id} className="rounded-xl bg-card p-3 text-body shadow-(--shadow-surface)">
            <p className="text-sm font-medium text-ink">{row.boat}</p>
            <p className="text-xs text-ink-secondary">{row.pier} · {row.state} · {dayMonth(row.until)}</p>
          </li>
        ))}
      </ul>
      {!found.length && <p role="status" className="py-6 text-center text-body text-ink-secondary">No boats match.</p>}
    </div>
  );
}
