import { useState } from "react";

import { money } from "@/house/format";
import { StatusBadge } from "@/house/state/status-badge";
import { DataTable, type DataTableColumn } from "@/house/controls/data-table";

interface Invoice {
  id: string;
  customer: string;
  status: "Paid" | "Due" | "Overdue";
  issued: string;
  amount: number;
}

const INVOICES: Invoice[] = [
  { id: "INV-2041", customer: "Alder Workshop", status: "Paid", issued: "Mar 3", amount: 4200 },
  { id: "INV-2042", customer: "Halden Studio", status: "Due", issued: "Mar 6", amount: 1850 },
  { id: "INV-2043", customer: "Brightside Dental", status: "Overdue", issued: "Feb 18", amount: 960 },
  { id: "INV-2044", customer: "Quill & Fern", status: "Paid", issued: "Mar 9", amount: 12400 },
  { id: "INV-2045", customer: "Lumen Freight", status: "Due", issued: "Mar 11", amount: 3310 },
  { id: "INV-2046", customer: "Atlas Coffee", status: "Paid", issued: "Mar 12", amount: 780 },
];

const TONE = { Paid: "success", Due: "warning", Overdue: "danger" } as const;

const COLUMNS: DataTableColumn<Invoice>[] = [
  { id: "id", header: "Invoice", width: 120 },
  { id: "customer", header: "Customer", sortValue: (row) => row.customer },
  { id: "status", header: "Status", cell: (row) => <StatusBadge tone={TONE[row.status]}>{row.status}</StatusBadge> },
  { id: "issued", header: "Issued", className: "hidden sm:table-cell" },
  { id: "amount", header: "Amount", numeric: true, sortValue: (row) => row.amount, cell: (row) => money(row.amount) },
];

export default function DataTableSample() {
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <DataTable
      className="w-full"
      label="Invoices"
      itemLabel="invoices"
      columns={COLUMNS}
      rows={INVOICES}
      getRowId={(row) => row.id}
      selectable
      selected={selected}
      onSelectedChange={setSelected}
      defaultSort={{ id: "amount", dir: "desc" }}
      pageSize={5}
    />
  );
}
