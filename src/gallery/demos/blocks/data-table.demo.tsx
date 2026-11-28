import { useMemo, useState } from "react";

import { DataTable, type DataTableColumn } from "@/blocks/data-table/data-table";
import { FilterBar } from "@/blocks/filter-bar/filter-bar";
import type { Demo } from "@/gallery/demo";
import { formatShortDate } from "@/lib/dates";
import { formatUsd } from "@/lib/format";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/ui/dropdown-menu";
import type { Tone } from "@/ui/tone";

interface Row {
  id: string;
  name: string;
  owner: string;
  status: "Active" | "Paused" | "Failed";
  amount: number;
  updated: Date;
}

const OWNERS = ["Ada Lovelace", "Grace Hopper", "Alan Turing", "Katherine Johnson"];
const STATUSES: Row["status"][] = ["Active", "Active", "Paused", "Active", "Failed"];
const TONE: Record<Row["status"], Tone> = { Active: "success", Paused: "neutral", Failed: "danger" };

const ROWS: Row[] = Array.from({ length: 23 }, (_, index) => ({
  id: `row-${index + 1}`,
  name: `Record ${String(index + 1).padStart(3, "0")}`,
  owner: OWNERS[index % OWNERS.length],
  status: STATUSES[index % STATUSES.length],
  amount: 1200 + ((index * 7919) % 9000),
  updated: new Date(2026, 10, 28 - index),
}));

const COLUMNS: DataTableColumn<Row>[] = [
  { id: "name", header: "Name", cell: (row) => row.name, sortValue: (row) => row.name },
  { id: "owner", header: "Owner", cell: (row) => row.owner, sortValue: (row) => row.owner, hideBelow: "sm" },
  {
    id: "status",
    header: "Status",
    cell: (row) => (
      <Badge tone={TONE[row.status]} dot>
        {row.status}
      </Badge>
    ),
    sortValue: (row) => row.status,
  },
  { id: "updated", header: "Updated", cell: (row) => formatShortDate(row.updated), sortValue: (row) => row.updated, hideBelow: "md" },
  { id: "amount", header: "Amount", numeric: true, cell: (row) => formatUsd(row.amount), sortValue: (row) => row.amount },
];

function Filtered() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<string[]>([]);
  const [owner, setOwner] = useState<string[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [opened, setOpened] = useState<string | null>(null);

  const rows = useMemo(
    () =>
      ROWS.filter(
        (row) =>
          row.name.toLowerCase().includes(query.trim().toLowerCase()) &&
          (status.length === 0 || status.includes(row.status)) &&
          (owner.length === 0 || owner.includes(row.owner)),
      ),
    [query, status, owner],
  );
  const clear = () => {
    setQuery("");
    setStatus([]);
    setOwner([]);
  };

  return (
    <DataTable
      label="Records"
      rows={rows}
      columns={COLUMNS}
      getRowId={(row) => row.id}
      pageSize={8}
      defaultSort={{ columnId: "updated", direction: "desc" }}
      activeId={opened}
      onRowOpen={(row) => setOpened(row.id)}
      selectedIds={selected}
      onSelectionChange={setSelected}
      bulkActions={<Button size="sm">Archive</Button>}
      rowActions={() => (
        <>
          <DropdownMenuItem>Duplicate</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="danger">Delete</DropdownMenuItem>
        </>
      )}
      empty={{ title: "No records match", description: "Try a different search or fewer filters.", action: <Button onClick={clear}>Clear filters</Button> }}
      toolbar={
        <FilterBar
          search={{ value: query, onChange: setQuery, placeholder: "Search records" }}
          filters={[
            {
              id: "status",
              label: "Status",
              multiple: true,
              value: status,
              onChange: setStatus,
              options: ["Active", "Paused", "Failed"].map((value) => ({
                value,
                label: value,
                count: ROWS.filter((row) => row.status === value).length,
              })),
            },
            { id: "owner", label: "Owner", value: owner, onChange: setOwner, options: OWNERS.map((value) => ({ value, label: value })) },
          ]}
          onClear={clear}
          summary={`${rows.length} records`}
        />
      }
    />
  );
}

const demo: Demo = {
  title: "DataTable and FilterBar",
  summary: "Scan many records, narrow them, sort them, tick some, open one.",
  states: [
    { id: "content", label: "With filters, selection and paging", render: () => <Filtered /> },
    {
      id: "compact",
      label: "Compact, read only",
      render: () => <DataTable label="Records" density="compact" rows={ROWS.slice(0, 6)} columns={COLUMNS} getRowId={(row) => row.id} />,
    },
    { id: "loading", label: "Loading", render: () => <DataTable label="Records" loading rows={[]} columns={COLUMNS} getRowId={(row) => row.id} /> },
    {
      id: "empty",
      label: "Empty",
      render: () => (
        <DataTable
          label="Records"
          rows={[]}
          columns={COLUMNS}
          getRowId={(row) => row.id}
          empty={{ title: "No records yet", description: "The first one you add shows up here.", action: <Button variant="primary">New record</Button> }}
        />
      ),
    },
    {
      id: "error",
      label: "Error",
      render: () => (
        <DataTable
          label="Records"
          rows={[]}
          columns={COLUMNS}
          getRowId={(row) => row.id}
          error={{ message: "The records could not be loaded.", onRetry: () => undefined }}
        />
      ),
    },
  ],
};

export default demo;
