import { ExpandableTable } from "@/house/list/expandable-table";
import { dayMonth, minorCurrency } from "@/house/format";

export default function Sample() {
  const { format } = minorCurrency();
  const rows = [
    {
      id: "PO-1042",
      studio: "Dune Press",
      date: "2026-12-16",
      items: [
        ["Archive boxes", 4800],
        ["Book cloth", 2500],
        ["Linen thread", 1200],
      ] as const,
    },
    {
      id: "PO-1041",
      studio: "Olive Lane",
      date: "2026-12-15",
      items: [
        ["Desk trays", 12900],
        ["Sample books", 2800],
      ] as const,
    },
    { id: "PO-1040", studio: "Alto Paper", date: "2026-12-12", items: [["Cotton stock", 31600]] as const },
    {
      id: "PO-1039",
      studio: "Grey Finch",
      date: "2026-12-09",
      items: [
        ["Foil sheets", 9200],
        ["Cutting mats", 7500],
      ] as const,
    },
  ];
  return (
    <ExpandableTable
      label="Purchase orders"
      multiple
      rows={rows}
      rowId={(r) => r.id}
      rowLabel={(r) => r.id}
      columns={[
        { label: "Order", cell: (r) => r.id },
        { label: "Supplier", cell: (r) => r.studio, fold: true },
        { label: "Placed", cell: (r) => dayMonth(r.date), fold: true },
        { label: "Total", cell: (r) => format(r.items.reduce((n, [, v]) => n + v, 0)), numeric: true },
      ]}
      details={(r) => (
        <dl className="grid gap-2">
          {r.items.map(([name, value]) => (
            <div key={name} className="flex justify-between">
              <dt>{name}</dt>
              <dd className="tabular-nums">{format(value)}</dd>
            </div>
          ))}
        </dl>
      )}
    />
  );
}
