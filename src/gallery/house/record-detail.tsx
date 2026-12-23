import { useState } from "react";

import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { day, daysBetween, money, num, today } from "@/house/format";
import { Cell, Row } from "@/house/layout/grid";
import type { TableColumn } from "@/house/list/table-columns";
import { TablePanel } from "@/house/list/table-panel";
import { RecordDetail, RecordDetailEmpty, SheetFacts, SheetFigures, SheetLines, SheetLinks, SheetSection } from "@/house/record/record-detail";
import { StatusBadge } from "@/house/state/status-badge";
import { Avatar } from "@/stacks/ui/avatar";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { toast } from "@/house/controls/toast";

import { REQUESTS, type PurchaseRequest } from "./record-detail-data";

type Shape = "sheet" | "dock";

const SHAPES = [
  { value: "sheet", label: "Sheet" },
  { value: "dock", label: "Dock" },
];
const SAYS: Record<Shape, string> = {
  sheet: "Slides over the page from the right.",
  dock: "Stands beside the list, as tall as it, and scrolls inside itself.",
};

const totalOf = (request: PurchaseRequest) => request.lines.reduce((sum, line) => sum + line.qty * line.price, 0);

/**
 * Six purchase requests; a request's number opens it as a sheet, or, with
 * the switch on Dock, beside the list (an empty dock says what to do). A
 * waiting request ends in the button that approves it; the arrows and the
 * stepper walk the list.
 */
export default function RecordDetailSample() {
  const [requests, setRequests] = useState(REQUESTS);
  const [shape, setShape] = useState<Shape>("sheet");
  const [openId, setOpenId] = useState(REQUESTS[0].id);
  const [open, setOpen] = useState(false);

  const index = requests.findIndex((request) => request.id === openId);
  const request = requests[index];
  const total = totalOf(request);
  const age = daysBetween(request.requested, today());
  const others = requests.filter((other) => other.requester === request.requester && other.id !== request.id);

  const show = (id: string) => {
    setOpenId(id);
    setOpen(true);
  };
  const approve = async () => {
    await new Promise((resolve) => window.setTimeout(resolve, 600));
    setRequests((current) => current.map((item) => (item.id === request.id ? { ...item, state: "done" } : item)));
    toast.success(`${request.id} approved`, { description: `${money(total)} to ${request.vendor}` });
  };

  const columns: TableColumn<PurchaseRequest>[] = [
    { id: "id", header: "Request", cell: (row) => <span className="whitespace-nowrap">{row.id}</span> },
    { id: "title", header: "What", priority: 2, cell: (row) => <span className="whitespace-nowrap">{row.title}</span> },
    { id: "state", header: "State", priority: 1, cell: (row) => <StatusBadge state={row.state} /> },
    { id: "total", header: "Total", numeric: true, priority: 1, cell: (row) => money(totalOf(row)) },
  ];

  const list = (
    <TablePanel
      itemLabel="requests"
      itemOne="request"
      rows={requests}
      columns={columns}
      getRowId={(row) => row.id}
      onOpen={(row) => show(row.id)}
      openId={open ? openId : null}
      waiting={(row) => row.state === "waiting" || row.state === "late"}
    />
  );

  const detail = (
    <RecordDetail
      as={shape}
      open={open}
      onClose={() => setOpen(false)}
      title={request.id}
      badges={<StatusBadge state={request.state} />}
      subtitle={request.title}
      position={{ index, count: requests.length }}
      onStep={(direction) => setOpenId(requests[index + direction]?.id ?? request.id)}
      footer={
        request.state === "waiting" ? (
          <ConfirmButton key={request.id} act="Approve" title={`Approve ${money(total)} to ${request.vendor}?`} description="It leaves the budget at once." onConfirm={approve} />
        ) : null
      }
      className={shape === "dock" ? "@3xl/page:absolute @3xl/page:inset-0" : undefined}
    >
      <SheetFigures
        items={[
          { label: "Total", value: money(total) },
          { label: "Lines", value: num(request.lines.length) },
          { label: "Age", value: `${num(age)} d`, hint: `since ${day(request.requested)}`, tone: request.state === "waiting" && age > 3 ? "warning" : undefined },
        ]}
      />
      <SheetSection title="Details">
        <SheetFacts
          items={[
            {
              label: "Requested by",
              value: (
                <span className="flex items-center gap-2">
                  <Avatar name={request.requester} size="xs" />
                  {request.requester}
                </span>
              ),
            },
            { label: "Vendor", value: request.vendor },
            { label: "Team", value: request.team },
            { label: "Needed by", value: day(request.neededBy) },
          ]}
        />
      </SheetSection>
      <SheetSection title="Lines" aside={`${num(request.lines.length)} ${request.lines.length === 1 ? "line" : "lines"}`}>
        <SheetLines
          lines={request.lines.map((line) => ({ id: line.id, label: line.label, detail: `${num(line.qty)} × ${money(line.price, true)}`, value: money(line.qty * line.price) }))}
          total={{ label: "Total", value: money(total) }}
        />
      </SheetSection>
      {others.length ? (
        <SheetSection title={`More from ${request.requester}`}>
          <SheetLinks items={others.map((other) => ({ id: other.id, label: other.title, detail: other.id, value: money(totalOf(other)) }))} onOpen={show} />
        </SheetSection>
      ) : null}
    </RecordDetail>
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl aria-label="Where the record opens" size="sm" options={SHAPES} value={shape} onValueChange={(next) => setShape(next as Shape)} />
        <span className="text-xs text-ink-tertiary">{SAYS[shape]}</span>
      </div>
      {shape === "sheet" ? (
        <>
          {list}
          {detail}
        </>
      ) : (
        <Row>
          <Cell span={7}>{list}</Cell>
          <Cell span={5} className="relative">
            {open ? detail : <RecordDetailEmpty title="Request">Open a request to see it here.</RecordDetailEmpty>}
          </Cell>
        </Row>
      )}
    </div>
  );
}
