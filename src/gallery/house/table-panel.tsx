import { useMemo, useState } from "react";

import { SAMPLE_STATES, sampleStateLabel, type SampleState } from "../sample-states";
import { dayMonth, money, num } from "@/house/format";
import { User } from "@/house/icons";
import type { TableColumn } from "@/house/list/table-columns";
import { optionsFrom, type TableField, type TableView } from "@/house/list/table-filter";
import { TablePanel, type BulkAction } from "@/house/list/table-panel";
import { StatusBadge } from "@/house/state/status-badge";
import { IconButton } from "@/stacks/ui/icon-button";
import { toast } from "@/house/controls/toast";
import { Tooltip } from "@/stacks/ui/tooltip";

import { INVOICES, ME, type Invoice } from "./table-panel-data";

const RANK: Record<SampleState, number> = { late: 0, waiting: 1, draft: 2, open: 3, done: 4 };
const invoices = (count: number) => `${num(count)} ${count === 1 ? "invoice" : "invoices"}`;

const COLUMNS: TableColumn<Invoice>[] = [
  { id: "id", header: "Invoice", sortValue: (row) => row.id, cell: (row) => <span className="whitespace-nowrap">{row.id}</span> },
  { id: "customer", header: "Customer", priority: 2, sortValue: (row) => row.customer, cell: (row) => <span className="whitespace-nowrap">{row.customer}</span> },
  { id: "work", header: "Work", priority: 3, sortValue: (row) => row.work },
  { id: "owner", header: "Owner", priority: 3, sortValue: (row) => row.owner, cell: (row) => <span className="whitespace-nowrap">{row.owner}</span> },
  { id: "due", header: "Due", priority: 2, sortValue: (row) => row.due, cell: (row) => <span className="whitespace-nowrap">{dayMonth(row.due)}</span> },
  { id: "state", header: "State", priority: 1, sortValue: (row) => RANK[row.state], cell: (row) => <StatusBadge state={row.state} /> },
  { id: "amount", header: "Amount", numeric: true, priority: 1, sortValue: (row) => row.amount, cell: (row) => money(row.amount) },
];

/**
 * Forty invoices of a studio as a screen's list: no card and no title (the
 * screen's header names it), the search-and-filter bar with its views and
 * four fields (one a date, "Due": this week, or two days), columns that leave as the frame narrows, the rows that wait
 * on someone drawn dark, and a selection with two bulk acts (marking as paid
 * asks first). The panel keeps the state. A `title` would put
 * it in a card, for a secondary list under a record or a report (the
 * report's table is one). The whole screen is `/gallery/screens/jobs`.
 */
export default function TablePanelSample() {
  const [rows, setRows] = useState(INVOICES);

  const fields = useMemo<TableField<Invoice>[]>(
    () => [
      { id: "customer", label: "Customer", options: optionsFrom(rows, (row) => row.customer), value: (row) => row.customer },
      { id: "work", label: "Work", options: optionsFrom(rows, (row) => row.work), value: (row) => row.work },
      { id: "owner", label: "Owner", options: optionsFrom(rows, (row) => row.owner), value: (row) => row.owner },
      { id: "due", label: "Due", kind: "date", value: (row) => row.due },
    ],
    [rows],
  );

  const views = useMemo<TableView<Invoice>[]>(() => {
    const view = (state: SampleState, empty?: string): TableView<Invoice> => ({
      id: state,
      label: sampleStateLabel(state),
      match: (row) => row.state === state,
      count: rows.filter((row) => row.state === state).length,
      empty,
    });
    return [{ id: "all", label: "All", count: rows.length }, view("open"), view("waiting"), view("late", "Nothing is past due."), view("done")];
  }, [rows]);

  const change = (chosen: Invoice[], patch: Partial<Invoice>) => {
    const ids = new Set(chosen.map((row) => row.id));
    setRows((current) => current.map((row) => (ids.has(row.id) ? { ...row, ...patch } : row)));
  };

  const assign = (chosen: Invoice[]) => {
    const owners = new Map(chosen.map((row) => [row.id, row.owner]));
    change(chosen, { owner: ME });
    toast(`${invoices(chosen.length)} assigned to ${ME}`, {
      action: {
        label: "Undo",
        onClick: () => setRows((current) => current.map((row) => owners.has(row.id) ? { ...row, owner: owners.get(row.id)! } : row)),
      },
    });
  };

  const actions: BulkAction<Invoice>[] = [
    {
      id: "assign",
      label: "Assign to me",
      run: assign,
    },
    {
      id: "paid",
      label: "Mark as paid",
      confirm: (chosen) => ({
        title: `Mark ${invoices(chosen.length)} as paid?`,
        description: `${money(chosen.reduce((sum, row) => sum + row.amount, 0))} is recorded as received. This cannot be undone.`,
      }),
      run: (chosen) => {
        change(chosen, { state: "done" });
        toast.success(`${invoices(chosen.length)} marked as paid`);
      },
    },
  ];

  return (
    <TablePanel
      itemLabel="invoices"
      itemOne="invoice"
      rows={rows}
      columns={COLUMNS}
      getRowId={(row) => row.id}
      search={{ text: (row) => `${row.id} ${row.customer} ${row.work} ${row.owner}` }}
      summary={{
        label: "All invoice amounts",
        metrics: SAMPLE_STATES.filter((state) => rows.some((row) => row.state === state)).map((state) => ({
          label: sampleStateLabel(state),
          value: money(rows.reduce((total, row) => total + (row.state === state ? row.amount : 0), 0)),
        })),
      }}
      fields={fields}
      views={views}
      defaultSort={{ id: "id", dir: "desc" }}
      waiting={(row) => row.state === "waiting" || row.state === "late"}
      rowActions={(row) =>
        row.state === "late" && row.owner !== ME ? (
          <Tooltip content="Assign to me">
            <IconButton variant="ghost" size="xs" aria-label={`Assign ${row.id} to me`} onClick={() => assign([row])}>
              <User />
            </IconButton>
          </Tooltip>
        ) : null
      }
      selection={{ actions }}
      empty="No invoices yet."
    />
  );
}
