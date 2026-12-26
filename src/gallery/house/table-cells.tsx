import { useState } from "react";

import { Building, Lock, LockOpen, Phone, Refresh, ShieldCheck, Truck, Wrench } from "@/house/icons";
import { AmountCell, IconCell, IconSet, PersonCell, TitleCell } from "@/house/list/cells";
import type { TableColumn } from "@/house/list/table-fit";
import { TablePanel } from "@/house/list/table-panel";
import { StatusBadge } from "@/house/state/status-badge";

import { JOBS, type Job } from "../screens/jobs-data";

const COLUMNS: TableColumn<Job>[] = [
  { id: "name", header: "Job", priority: 1, cell: (job) => <TitleCell title={job.name} description={job.summary} /> },
  { id: "state", header: "State", priority: 1, cell: (job) => <StatusBadge state={job.state} /> },
  { id: "engineer", header: "Engineer", cell: (job) => <PersonCell name={job.engineer.name} detail={job.engineer.trade} narrow={job.site} /> },
  { id: "site", header: "Site", priority: 3, cell: (job) => <IconCell icon={<Building />}>{job.site}</IconCell> },
  { id: "access", header: "Access", priority: 3, cell: (job) => <IconCell icon={job.keyed ? <Lock /> : <LockOpen />} label={job.keyed ? "The site keeps the key" : "Open access"} /> },
  { id: "kind", header: "Kind", priority: 3, cell: (job) => <IconCell icon={job.kind === "Repair" ? <Wrench /> : <Refresh />}>{job.kind}</IconCell> },
  {
    id: "needs",
    header: "Needs",
    priority: 3,
    cell: (job) => (
      <IconSet
        items={[
          { id: "van", icon: <Truck />, label: "A van", on: job.van },
          { id: "call", icon: <Phone />, label: "Call ahead", on: job.callAhead },
          { id: "permit", icon: <ShieldCheck />, label: "A permit", on: job.permit },
        ]}
      />
    ),
  },
  { id: "visits", header: "Visits", numeric: true },
  { id: "bill", header: "To bill", numeric: true, priority: 2, cell: (job) => <AmountCell value={(job.visits + 2) * 180} of={(job.visits + 2) * 310} /> },
];

/**
 * Every kind of cell in one short list, none drawn by hand: a name over a
 * description that wraps (its row grows, the other cells stay centred), a
 * state, a person (narrow, their site comes under them), a glyph with its
 * words, a glyph alone (hover it for what it says), a set of glyphs dim when
 * off, a figure and an amount that is part of another on the right. A row opens (`onOpen`): the whole row is
 * the target and the open one is marked.
 */
export default function TableCellsSample() {
  const [openId, setOpenId] = useState<string | null>(null);
  return <TablePanel itemLabel="jobs" itemOne="job" rows={JOBS.slice(0, 5)} columns={COLUMNS} getRowId={(job) => job.id} onOpen={(job) => setOpenId(job.id)} openId={openId} />;
}
