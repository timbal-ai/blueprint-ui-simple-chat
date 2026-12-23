import { STATES, type StateId } from "@/app/states";
import type { SampleState } from "../sample-states";
import { dayMonth, money } from "@/house/format";
import type { TableColumn } from "@/house/list/table-fit";
import { TablePanel } from "@/house/list/table-panel";
import { StatusBadge } from "@/house/state/status-badge";

interface Request {
  id: string;
  title: string;
  by: string;
  amount: number;
  needed: string;
  state: SampleState;
}

const REQUESTS: Request[] = [
  { id: "PR-212", title: "Headsets for the support desk", by: "Jun Park", amount: 640, needed: "2026-12-18", state: "late" },
  { id: "PR-209", title: "Colour proofing paper, 20 packs", by: "Ines Varga", amount: 380, needed: "2026-12-23", state: "waiting" },
  { id: "PR-207", title: "Second monitor for the edit suite", by: "Ines Varga", amount: 1_290, needed: "2026-12-29", state: "open" },
  { id: "PR-213", title: "Studio lights for the product shoot", by: "Mara Ellison", amount: 2_150, needed: "2027-01-08", state: "draft" },
  { id: "PR-204", title: "Accounting software, yearly seat", by: "Tomas Reyes", amount: 720, needed: "2026-12-01", state: "done" },
];

const COLUMNS: TableColumn<Request>[] = [
  { id: "id", header: "Request", cell: (request) => <span className="text-ink-tertiary tabular-nums">{request.id}</span>, width: 96 },
  { id: "title", header: "What", cell: (request) => <span className="font-medium text-ink">{request.title}</span>, className: "whitespace-nowrap" },
  { id: "by", header: "Asked by", className: "whitespace-nowrap" },
  { id: "needed", header: "Needed by", cell: (request) => dayMonth(request.needed), className: "whitespace-nowrap" },
  { id: "amount", header: "Amount", numeric: true, cell: (request) => money(request.amount) },
  { id: "state", header: "Status", cell: (request) => <StatusBadge state={request.state} /> },
];

/**
 * Every state `src/app/states.ts` names, as its badge; a key it has not
 * named yet, written as words in grey; a tone and words of one's own for
 * what is not a state; then the badge where it lives most, a table cell.
 */
export default function StatusBadgeSample() {
  return (
    <div className="flex flex-col gap-6">
      <ul aria-label="Every state" className="flex flex-wrap gap-2">
        {(Object.keys(STATES) as StateId[]).map((state) => (
          <li key={state}>
            <StatusBadge state={state} />
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-x-8 gap-y-3">
        <span className="flex items-center gap-2">
          <StatusBadge state="in_review" />
          <span className="text-xs text-ink-tertiary">A key the project has not named</span>
        </span>
        <span className="flex items-center gap-2">
          <StatusBadge tone="info" progress="partial">
            2 of 5 received
          </StatusBadge>
          <span className="text-xs text-ink-tertiary">Not a state: a tone and words</span>
        </span>
      </div>
      <TablePanel itemLabel="requests" itemOne="request" columns={COLUMNS} rows={REQUESTS} getRowId={(request) => request.id} />
    </div>
  );
}
